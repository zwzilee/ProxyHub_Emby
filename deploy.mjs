// 部署 ProxyHub_Emby（明文 4.1.4 + 改版日报）到 Cloudflare Workers
// 用法：node deploy.mjs            （首次：建库 + 推脚本 + 绑域名 + 加 cron）
//       node deploy.mjs --code     （只重推代码，沿用已有 D1）
import fs from 'node:fs';

const API = 'https://api.cloudflare.com/client/v4';
const TOKEN = process.env.CF_API_TOKEN;
const ACCOUNT = process.env.CF_ACCOUNT_ID;
const SCRIPT = process.env.SCRIPT_NAME || 'emby-proxy';
const DB_NAME = process.env.DB_NAME || 'emby_proxy_db';
const ADMIN_TOKEN = process.env.ADMIN_TOKEN;
const COMPAT = process.env.COMPAT_DATE || '2026-11-01';
const HOSTS = (process.env.HOSTS || 'emby.qwwp.us.ci,emby.qwwp.cc.cd').split(',').map((s) => s.trim()).filter(Boolean);
const ZONES = { 'qwwp.us.ci': 'b22428fc53f2c48285d2497a513476bb', 'qwwp.cc.cd': '6368b64957f844389530f3cbf0da417d' };
// 默认部署混淆版（worker.obf.js = 混淆主体 + 日报补丁）；要推明文用 WORKER_FILE=worker.js
const WORKER_FILE = process.env.WORKER_FILE || 'worker.obf.js';
// 日报「流量使用量」要读 Cloudflare Analytics，需把 token 与 zone id 绑进 Worker
const CF_TOKEN_BIND = process.env.CF_TOKEN_BIND || TOKEN;
const CF_ZONE_BIND = process.env.CF_ZONE_BIND || ZONES['qwwp.us.ci'];
const REPORT_HOST = process.env.REPORT_HOST || 'emby';
const CF_DOMAIN_BIND = process.env.CF_DOMAIN_BIND || 'emby.qwwp.us.ci';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function cf(path, opt = {}) {
  const res = await fetch(API + path, {
    ...opt,
    headers: { Authorization: 'Bearer ' + TOKEN, ...(opt.headers || {}) },
  });
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { json = { raw: text }; }
  if (!res.ok || json.success === false) {
    throw new Error(`${opt.method || 'GET'} ${path} -> ${res.status} ${JSON.stringify(json.errors || json)}`);
  }
  return json.result;
}

async function ensureDb() {
  if (process.env.DB_ID) { console.log('D1 用环境变量 DB_ID:', process.env.DB_ID); return process.env.DB_ID; }
  try {
    const list = await cf(`/accounts/${ACCOUNT}/d1/database`);
    const hit = (list || []).find((d) => d.name === DB_NAME);
    if (hit) { console.log('D1 已存在:', hit.uuid); return hit.uuid; }
    const created = await cf(`/accounts/${ACCOUNT}/d1/database`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: DB_NAME }),
    });
    console.log('D1 已创建:', created.uuid);
    return created.uuid;
  } catch (e) {
    // 窄 token 没给 D1 权限时，退回线上已有的 DB 绑定继续部署（不用为了推代码去开 D1 权限）
    const live = await fetchLiveBindings();
    const db = (live || []).find((b) => b.type === 'd1' && b.name === 'DB');
    if (!db || !db.id) {
      throw new Error(`D1 接口不可用（${e.message}），请设置 DB_ID 环境变量，或给 CF_API_TOKEN 加 D1 Read`);
    }
    console.log('D1 接口不可用，改用线上绑定 DB:', db.id);
    return db.id;
  }
}

// 读取线上现有绑定（保留用户手动加的绑定/值）
async function fetchLiveBindings() {
  try {
    const r = await fetch(`${API}/accounts/${ACCOUNT}/workers/scripts/${SCRIPT}/settings`, {
      headers: { Authorization: 'Bearer ' + TOKEN },
    });
    const j = await r.json();
    if (!r.ok || j.success === false) return [];
    // /settings 返回 result.bindings = 线上当前全部绑定
    return (j.result && j.result.bindings) || [];
  } catch (e) {
    console.warn('读取线上绑定失败，将仅提交默认绑定:', e.message);
    return [];
  }
}

async function pushCode(dbId) {
  const file = WORKER_FILE;
  const code = fs.readFileSync(new URL(file, import.meta.url));

  // 默认绑定（来自 env / secrets）
  const defaults = [
    { type: 'd1', name: 'DB', id: dbId },
    { type: 'plain_text', name: 'ADMIN_TOKEN', text: ADMIN_TOKEN },
    { type: 'plain_text', name: 'CF_ACCOUNT_ID', text: ACCOUNT },
    { type: 'plain_text', name: 'CF_WORKER_NAME', text: SCRIPT },
    { type: 'plain_text', name: 'CF_API_TOKEN', text: CF_TOKEN_BIND },
    { type: 'plain_text', name: 'CF_ZONE_ID', text: CF_ZONE_BIND },
    { type: 'plain_text', name: 'CF_DOMAIN', text: CF_DOMAIN_BIND },
    { type: 'plain_text', name: 'REPORT_HOST', text: REPORT_HOST },
  ];
  const defMap = new Map(defaults.map((b) => [b.name, b]));

  // 与线上合并：线上有、但 defaults 里没有的绑定 → 原样保留（用户手动加的）
  // 线上有、defaults 也有的 → 用 defaults（secrets）覆盖；但若 secrets 值为空，则保留线上值
  const live = await fetchLiveBindings();
  const merged = [];
  const seen = new Set();
  for (const b of live) {
    if (defMap.has(b.name)) {
      const d = defMap.get(b.name);
      const empty = d.type === 'plain_text' && (d.text === undefined || d.text === '');
      merged.push(empty ? b : d);
    } else {
      merged.push(b); // 用户手动加的绑定，保留
    }
    seen.add(b.name);
  }
  // defaults 里线上还没有的，补上
  for (const d of defaults) {
    if (!seen.has(d.name) && !(d.type === 'plain_text' && (d.text === undefined || d.text === ''))) {
      merged.push(d);
    }
  }
  if (live.length) {
    console.log('线上绑定', live.length, '个，合并后', merged.length, '个（保留用户自定义绑定）');
  }

  const metadata = {
    main_module: 'worker.js',
    compatibility_date: COMPAT,
    bindings: merged,
  };
  const buildForm = () => {
    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify({
      main_module: 'worker.js',
      compatibility_date: COMPAT,
      bindings: merged,
    })], { type: 'application/json' }), 'metadata.json');
    form.append('worker.js', new Blob([code], { type: 'application/javascript+module' }), 'worker.js');
    return form;
  };

  // 1.7MB 的 PUT 在跨境链路上容易断，重试三次（每次重建 FormData，流不能复用）
  let lastErr;
  for (let i = 1; i <= 3; i++) {
    try {
      const r = await fetch(`${API}/accounts/${ACCOUNT}/workers/scripts/${SCRIPT}`, {
        method: 'PUT',
        headers: { Authorization: 'Bearer ' + TOKEN },
        body: buildForm(),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || j.success === false) throw new Error('部署失败: ' + JSON.stringify(j.errors || j));
      console.log('代码已部署:', j.result.id, 'etag', j.result.etag, 'handlers', JSON.stringify(j.result.handlers), 'size', code.length);
      return;
    } catch (e) {
      lastErr = e;
      const cause = e.cause && (e.cause.message || e.cause.code) ? ` / ${e.cause.message || e.cause.code}` : '';
      console.log(`部署请求第 ${i} 次失败: ${e.message}${cause}`);
      if (i < 3) await sleep(1500 * i);
    }
  }
  throw new Error('部署失败（已重试 3 次）: ' + lastErr.message);
}

async function ensureDomains() {
  const existing = await cf(`/accounts/${ACCOUNT}/workers/domains`);
  for (const host of HOSTS) {
    if ((existing || []).some((d) => d.hostname === host)) { console.log('自定义域已存在:', host); continue; }
    const zoneName = Object.keys(ZONES).find((z) => host.endsWith(z));
    if (!zoneName) { console.log('跳过（不在已知 zone）:', host); continue; }
    try {
      const r = await cf(`/accounts/${ACCOUNT}/workers/domains`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ zone_id: ZONES[zoneName], hostname: host, service: SCRIPT, environment: 'production' }),
      });
      console.log('自定义域已绑定:', host, 'cert', r.cert_id);
      await sleep(2500);
    } catch (e) { console.log('自定义域失败:', host, e.message); }
  }
}

async function ensureCron() {
  await cf(`/accounts/${ACCOUNT}/workers/scripts/${SCRIPT}/schedules`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify([{ cron: '0 * * * *' }]),
  });
  console.log('cron 已设置: 每小时检查一次（日报按配置的整点触发）');
}

// 部署前校验 token 有效，失效就中止（避免用旧/失效 token 覆盖线上绑定）
async function preflightToken() {
  if (process.env.SKIP_TOKEN_CHECK === '1') return;
  const r = await fetch(`${API}/user/tokens/verify`, {
    headers: { Authorization: 'Bearer ' + TOKEN },
  });
  const j = await r.json().catch(() => ({}));
  // /user/tokens/verify 只对 User-scoped token 有效；Account-scoped token 会返回 401，
  // 此时退回用 /accounts 接口本身探活（能读到自己即可）
  if (j && j.success === true && j.result && j.result.status === 'active') {
    console.log('token 校验: active ✔');
    return;
  }
  const probe = await fetch(`${API}/accounts/${ACCOUNT}`, {
    headers: { Authorization: 'Bearer ' + TOKEN },
  });
  if (probe.ok) {
    console.log('token 校验: 可读取账号（verify 接口不适用于此 token，已回退探活）✔');
    return;
  }
  throw new Error('CF_API_TOKEN 校验失败（' + probe.status + '），已中止部署，未改动线上绑定');
}

const main = async () => {
  if (!TOKEN || !ACCOUNT || !ADMIN_TOKEN) throw new Error('需要 env: CF_API_TOKEN / CF_ACCOUNT_ID / ADMIN_TOKEN');
  await preflightToken();
  const codeOnly = process.argv.includes('--code');
  const dbId = codeOnly ? (process.env.DB_ID || (await ensureDb())) : await ensureDb();
  await pushCode(dbId);
  if (!codeOnly) { await ensureDomains(); await ensureCron(); }
  console.log('DB_ID=' + dbId);
};
main().catch((e) => { console.error('FAILED:', e.message); process.exit(1); });
