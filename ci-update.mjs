// CI 专用：检测上游 → 有新版才重拼（4.1.16 起统一走 build-obf.mjs，补丁层一处维护）。
// 环境变量：UPSTREAM_REPO / UPSTREAM_BRANCH（可选）
// 退出码：0 = 无更新或已重拼成功；2 = 锚点失配（人工介入，不写产物）；3 = 其他失败
// 副作用：有新版本时覆盖 src/worker.base.js 与 dist/worker.obf.js（旧产物存 dist/worker.obf.prev.js），
//        并在 GITHUB_OUTPUT 写出 updated=true / version=<新版本号>
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const HERE = import.meta.dirname;
const REPO = process.env.UPSTREAM_REPO || 'MakkaPakka518/ProxyHub_Emby';
const BRANCH = process.env.UPSTREAM_BRANCH || 'main';
const RAW = (p) => `https://raw.githubusercontent.com/${REPO}/${BRANCH}/${p.split('/').map(encodeURIComponent).join('/')}`;

const BASE = path.join(HERE, 'src', 'worker.base.js');
const OBF_OUT = path.join(HERE, 'dist', 'worker.obf.js');

const out = (k, v) => { if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`); console.log(`[out] ${k}=${v}`); };
const ver = (s) => (s.match(/VERSION:\s*([\d.]+)/) || [, '?'])[1];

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

// 与 build-obf.mjs 的体检项保持一致：补丁靠这几个顶层声明活着
const ANCHORS = [
  { re: /async function buildDailyReport\s*\(/, why: 'buildDailyReport 顶层函数（日报补丁）' },
  { re: /function playerNameFromUA\s*\(/, why: 'playerNameFromUA（日报补丁复用）' },
  { re: /function htmlResponse\s*\(/, why: 'htmlResponse 顶层函数（界面补丁）' },
  { re: /function ddlOnce\s*\(/, why: 'ddlOnce（日报补丁）' },
  { re: /export\s+default\s*\{\s*async\s*['"]fetch['"]\s*\(/, why: "export default {async 'fetch'(…)}（geo/WS 包装）" },
];
const FATAL = [
  { re: /\b(?:const|let)\s+buildDailyReport\s*=/, why: 'buildDailyReport 变成 const/let，重赋值会抛错' },
  { re: /\b(?:const|let)\s+htmlResponse\s*=/, why: 'htmlResponse 变成 const/let，界面补丁无法替换' },
  { re: /export\s*\{\s*buildDailyReport/, why: '已有同名 export，追加补丁会冲突' },
];

const main = async () => {
  out('updated', 'false');
  const curBase = fs.existsSync(BASE) ? fs.readFileSync(BASE, 'utf8') : '';
  const curVersion = curBase ? ver(curBase) : '?';

  const plain = await get(RAW('明文/worker.js'));
  const newVersion = ver(plain);
  console.log(`上游最新: ${newVersion} | 本地底包: ${curVersion}`);

  if (curBase && curVersion === newVersion) {
    out('reason', 'same');
    console.log('结论：已是最新版本，无需升级。');
    return;
  }

  const newObf = await get(RAW('worker.js'));
  console.log(`上游主体 ${newObf.length} 字符，开始锚点体检`);

  let blocked = false;
  for (const a of FATAL) if (a.re.test(newObf)) { console.log('✗ 致命:', a.why); blocked = true; }
  for (const a of ANCHORS) {
    const ok = a.re.test(newObf);
    console.log((ok ? '✓' : '✗') + ' 锚点:', a.why);
    if (!ok) blocked = true;
  }
  if (blocked) { out('reason', 'anchors'); console.log('结论：锚点没对上，不升级，需人工检查 report-patch.js / ui-patch.js。'); process.exitCode = 2; return; }

  // 换底包 → 用 build-obf.mjs 重拼（主体 + 日报 + 界面 + 地理围栏 + WS 透传，全部由它拼）
  if (fs.existsSync(BASE)) fs.copyFileSync(BASE, path.join(HERE, 'src', 'worker.base.prev.js'));
  fs.writeFileSync(BASE, newObf);

  let built;
  try {
    execFileSync(process.execPath, [path.join(HERE, 'build-obf.mjs')], { cwd: HERE, stdio: 'inherit' });
    built = fs.readFileSync(OBF_OUT, 'utf8');
  } catch (e) {
    // 重拼失败就把底包还原，别把仓库留在半坏状态
    if (fs.existsSync(path.join(HERE, 'src', 'worker.base.prev.js'))) fs.copyFileSync(path.join(HERE, 'src', 'worker.base.prev.js'), BASE);
    throw new Error('build-obf.mjs 失败，底包已还原: ' + (e && e.message));
  }

  const checks = {
    '混淆体(_0x>500)': (_tokens(built) > 500),
    '日报补丁': built.includes('buildDailyReport = async function'),
    '界面补丁': built.includes('界面补丁'),
    '地理围栏补丁': built.includes('地理围栏补丁'),
    'WebSocket 透传': built.includes('__wsProxy'),
    '播放去重补丁': built.includes('__PLAY_WINDOW_MS'),
  };
  let bad = 0;
  for (const [k, v] of Object.entries(checks)) { console.log((v ? '✓' : '✗') + ' ' + k); if (!v) bad++; }
  if (bad) {
    if (fs.existsSync(path.join(HERE, 'src', 'worker.base.prev.js'))) fs.copyFileSync(path.join(HERE, 'src', 'worker.base.prev.js'), BASE);
    throw new Error('重拼结果校验失败，底包已还原');
  }

  fs.rmSync(path.join(HERE, 'src', 'worker.base.prev.js'), { force: true });
  out('updated', 'true');
  out('version', newVersion);
  console.log(`已重拼: ${OBF_OUT} 合计 ${(Buffer.byteLength(built) / 1048576).toFixed(2)} MiB（${newVersion}）`);
};

function _tokens(s) { return (s.match(/_0x[0-9a-f]{4,}/g) || []).length; }

main().catch((e) => { console.error('FAILED:', e.message); process.exit(3); });
