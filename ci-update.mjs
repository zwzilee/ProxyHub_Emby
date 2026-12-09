// CI 专用：检测上游 → 有新版才重拼（三层补丁全保留）。供 GitHub Actions 调用。
// 环境变量：UPSTREAM_REPO / UPSTREAM_BRANCH（可选）
// 退出码：0 = 无更新或已重拼成功；2 = 锚点失配（人工介入，不写产物）；3 = 其他失败
// 副作用：有新版本时，覆盖 dist/worker.obf.js（旧版存 dist/worker.obf.prev.js），并写出 GITHUB_OUTPUT 的 updated=true
import fs from 'node:fs';
import path from 'node:path';

const HERE = import.meta.dirname;
const REPO = process.env.UPSTREAM_REPO || 'MakkaPakka518/ProxyHub_Emby';
const BRANCH = process.env.UPSTREAM_BRANCH || 'main';
const RAW = (p) => `https://raw.githubusercontent.com/${REPO}/${BRANCH}/${p.split('/').map(encodeURIComponent).join('/')}`;
const OBF_OUT = path.join(HERE, 'dist', 'worker.obf.js');
const PATCH = path.join(HERE, 'report-patch.js');
const UI = path.join(HERE, 'ui-patch.js');
const GEO = path.join(HERE, 'geo-patch.js');

const out = (k, v) => { if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`); console.log(`[out] ${k}=${v}`); };

const get = async (url, tries = 4) => {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'proxyhub-ci' }, signal: AbortSignal.timeout(60000) });
      if (!r.ok) throw new Error(`GET ${url} -> ${r.status}`);
      return await r.text();
    } catch (e) { last = e; await new Promise((s) => setTimeout(s, 1200 * (i + 1))); }
  }
  throw new Error(`拉取失败（重试 ${tries} 次）: ${last && last.message}`);
};

const ANCHORS = [
  { re: /async function buildDailyReport\s*\(/, why: 'buildDailyReport 顶层函数（日报补丁）' },
  { re: /function playerNameFromUA\s*\(/, why: 'playerNameFromUA（日报补丁复用）' },
  { re: /function htmlResponse\s*\(/, why: 'htmlResponse 顶层函数（界面补丁）' },
  { re: /export default\s*\{/, why: 'export default 入口对象（geo 包装）' },
];
const FATAL = [
  { re: /\b(?:const|let)\s+buildDailyReport\s*=/, why: 'buildDailyReport 变成 const/let，重赋值会抛错' },
  { re: /export\s*\{\s*buildDailyReport/, why: '已有同名 export，追加补丁会冲突' },
];

const main = async () => {
  out('updated', 'false');
  const curObf = fs.existsSync(OBF_OUT) ? fs.readFileSync(OBF_OUT, 'utf8') : '';
  const curVersion = (curObf.match(/VERSION:\s*([\d.]+)/) || [, '?'])[1];

  const plain = await get(RAW('明文/worker.js'));
  const newVersion = (plain.match(/VERSION:\s*([\d.]+)/) || [, '?'])[1];
  const newObf = await get(RAW('worker.js'));
  console.log(`上游最新: ${newVersion} | 当前: ${curVersion} | 上游主体 ${newObf.length} 字符`);

  let blocked = false;
  for (const a of FATAL) if (a.re.test(newObf)) { console.log('✗ 致命:', a.why); blocked = true; }
  for (const a of ANCHORS) {
    const ok = a.re.test(newObf);
    console.log((ok ? '✓' : '✗') + ' 锚点:', a.why);
    if (!ok) blocked = true;
  }
  if (blocked) { out('reason', 'anchors'); console.log('结论：锚点没对上，不升级，需人工检查 report-patch/ui-patch。'); process.exitCode = 2; return; }

  // 判断是否需要升级：只看版本号是否变化（不用字节前缀比对——上游 worker.js 与本地混淆主体
  // 因换行/语言常量等字节不同，前缀比对会误判为「有新版」，导致每次 CI 都重拼、空提交）。
  const same = curObf && curVersion === newVersion;
  if (same) { out('reason', 'same'); console.log('结论：已是最新版本，无需升级。'); return; }

  // 三层补丁全保留：主体 + 日报 + 界面 + 地理围栏
  const patch = fs.readFileSync(PATCH, 'utf8');
  const ui = fs.readFileSync(UI, 'utf8');
  const geo = fs.readFileSync(GEO, 'utf8');
  const obf = newObf.replace(/export\s+default\s*\{/, 'const __phUpstream={');
  if (obf === newObf) throw new Error('新版主体 export default 不是 {async fetch} 形态，geo 包装无法安全替换');

  const built = obf
    + '\n\n/* ==== ProxyHub 日报补丁（本地追加，混淆主体未改动）==== */\n' + patch
    + '\n\n/* ==== 界面补丁：登录页 + 漫画面板 + 地图格子（本地追加，混淆主体未改动）==== */\n' + ui
    + '\n\n/* ==== 地理围栏补丁：emby.qwwp.us.ci 仅允许 CN/TW/HK/JP/SG/US ==== */\n' + geo;

  // 保守校验：产物必须是混淆体（有 _0x 令牌）、且三段补丁都在
  const okObf = (_tokens(built) > 500) && built.includes('地理围栏补丁') && built.includes('界面补丁') && buildDailyReportPresent(built);
  if (!okObf) throw new Error('重拼结果校验失败：不是混淆体或缺补丁层');

  if (curObf) fs.writeFileSync(OBF_OUT.replace(/\.js$/, '.prev.js'), curObf);
  fs.writeFileSync(OBF_OUT, built);
  out('updated', 'true');
  out('version', newVersion);
  console.log(`已重拼: ${OBF_OUT} 合计 ${(Buffer.byteLength(built) / 1048576).toFixed(2)} MiB（${newVersion}）`);
};

function _tokens(s) { return (s.match(/_0x[0-9a-f]{4,}/g) || []).length; }
function buildDailyReportPresent(s) { return s.includes('buildDailyReport = async function'); }

main().catch((e) => { console.error('FAILED:', e.message); process.exit(3); });
