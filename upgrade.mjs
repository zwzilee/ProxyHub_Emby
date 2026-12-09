// 上游升级流水线：拉新版混淆主体 → 体检锚点 → 重新拼补丁 → 可选部署
// 用法：
//   node proxyhub/upgrade.mjs            只检查（上游版本 / 与你线上是否一致）
//   node proxyhub/upgrade.mjs --apply    拉新版 + 体检 + 重拼 worker.obf.js（旧版留 .prev.js）
//   node proxyhub/upgrade.mjs --deploy   --apply 之后再自动推送（需要 CF_API_TOKEN / CF_ACCOUNT_ID / ADMIN_TOKEN）
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const HERE = import.meta.dirname;
const ROOT = path.dirname(HERE);
const REPO = process.env.UPSTREAM_REPO || 'MakkaPakka518/ProxyHub_Emby';
const BRANCH = process.env.UPSTREAM_BRANCH || 'main';
const RAW = (p) => `https://raw.githubusercontent.com/${REPO}/${BRANCH}/${p.split('/').map(encodeURIComponent).join('/')}`;
const OBF_OUT = path.join(HERE, 'dist', 'worker.obf.js');
const PATCH = path.join(HERE, 'report-patch.js');
const APIDIR = path.join(HERE, 'upstream');

const args = new Set(process.argv.slice(2));
const APPLY = args.has('--apply') || args.has('--deploy');
const DEPLOY = args.has('--deploy');

const get = async (url, tries = 4) => {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'proxyhub-upgrade' }, signal: AbortSignal.timeout(60000) });
      if (!r.ok) throw new Error(`GET ${url} -> ${r.status}`);
      return await r.text();
    } catch (e) {
      last = e;
      await new Promise((s) => setTimeout(s, 1200 * (i + 1)));
    }
  }
  throw new Error(`拉取失败（重试 ${tries} 次）: ${last && last.message}`);
};

// 补丁能生效的前提：这些锚点必须还在新版里
const ANCHORS = [
  { re: /async function buildDailyReport\s*\(/, why: 'buildDailyReport 顶层函数声明（日报补丁靠重赋值接管）' },
  { re: /function playerNameFromUA\s*\(/, why: 'playerNameFromUA（日报补丁复用它解析 UA）' },
  { re: /function htmlResponse\s*\(/, why: 'htmlResponse 顶层函数声明（界面补丁靠重赋值接管）' },
  { re: /export default\s*\{/, why: 'export default 入口对象（geo 包装依赖）' },
];
const FATAL = [
  { re: /\b(?:const|let)\s+buildDailyReport\s*=/, why: 'buildDailyReport 变成了 const/let，重赋值会抛错，补丁策略失效' },
  { re: /export\s*\{\s*buildDailyReport/, why: '已有同名 export，追加补丁会冲突' },
];

const main = async () => {
  // 回滚：把上一次升级前的成品换回来再推一遍
  if (args.has('--rollback')) {
    const prev = OBF_OUT.replace(/\.js$/, '.prev.js');
    if (!fs.existsSync(prev)) throw new Error('没有找到 ' + prev + '，无法回滚');
    fs.copyFileSync(prev, OBF_OUT);
    console.log('已用备份覆盖:', prev, '->', OBF_OUT);
    execFileSync(process.execPath, [path.join(HERE, 'deploy.mjs'), '--code'], { stdio: 'inherit' });
    return;
  }

  const curObf = fs.existsSync(OBF_OUT) ? fs.readFileSync(OBF_OUT, 'utf8') : '';
  const curVersion = (curObf.match(/VERSION:\s*([\d.]+)/) || [, '?'])[1];

  console.log('拉取上游信息 …');
  const plain = await get(RAW('明文/worker.js'));
  const newVersion = (plain.match(/VERSION:\s*([\d.]+)/) || [, '?'])[1];
  const newObf = await get(RAW('worker.js'));

  console.log('上游最新版本:', newVersion, '| 当前部署的混淆文件版本:', curVersion);
  console.log('新混淆主体:', newObf.length, '字符');

  // 体检：先阻断，再警告
  let blocked = false;
  for (const a of FATAL) {
    if (a.re.test(newObf)) { console.log('✗ 致命:', a.why); blocked = true; }
  }
  for (const a of ANCHORS) {
    console.log((a.re.test(newObf) ? '✓' : '✗') + ' 锚点:', a.why);
    if (!a.re.test(newObf)) blocked = true;
  }
  const patch = fs.readFileSync(PATCH, 'utf8');
  if (!patch.includes('buildDailyReport = async function')) { console.log('✗ 补丁文件里没有重赋值语句'); blocked = true; }

  const same = curObf ? curObf.startsWith(newObf.slice(0, 20000)) && curObf.length > 0 && curVersion === newVersion : false;
  if (same) console.log('\n结论：线上就是这个版本，无需升级。');
  if (blocked) {
    console.log('\n结论：锚点没对上，先别升级。上游可能重构了日报部分，需要人工看 report-patch.js 再决定。');
    process.exitCode = 2;
    return;
  }
  if (!APPLY) {
    console.log('\n检查通过。要升级执行: node proxyhub/upgrade.mjs --apply');
    return;
  }

  // 归档：上游原文 + 旧的成品，都留一份
  fs.mkdirSync(APIDIR, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  fs.writeFileSync(path.join(APIDIR, `worker.obf-${newVersion}-${stamp}.js`), newObf);
  fs.writeFileSync(path.join(APIDIR, `worker.plain-${newVersion}-${stamp}.js`), plain);
  if (curObf) fs.writeFileSync(OBF_OUT.replace(/\.js$/, '.prev.js'), curObf);

  // 与 build-obf.mjs 完全同一条组装线：主体 + 日报 + 界面 + 地理围栏，保证补丁不被覆盖
  const ui = fs.readFileSync(path.join(HERE, 'ui-patch.js'), 'utf8');
  const geo = fs.readFileSync(path.join(HERE, 'geo-patch.js'), 'utf8');
  const obf = newObf.replace(/export\s+default\s*\{/, 'const __phUpstream={');
  if (obf === newObf) throw new Error('新版主体 export default 不是 {async fetch} 形态，geo 包装无法安全替换');
  const out = obf
    + '\n\n/* ==== ProxyHub 日报补丁（本地追加，混淆主体未改动）==== */\n' + patch
    + '\n\n/* ==== 界面补丁：登录页 + 漫画面板 + 地图格子（本地追加，混淆主体未改动）==== */\n' + ui
    + '\n\n/* ==== 地理围栏补丁：emby.qwwp.us.ci 仅允许 CN/TW/HK/JP/SG/US ==== */\n' + geo;
  fs.writeFileSync(OBF_OUT, out);
  console.log('\n已重拼:', OBF_OUT, '合计', (Buffer.byteLength(out) / 1048576).toFixed(2), 'MiB');
  console.log('本地补丁：report-patch + ui-patch + geo-patch 三层已叠加');
  console.log('旧版备份:', OBF_OUT.replace(/\.js$/, '.prev.js'), '| 上游原文归档:', APIDIR);

  // 生成可本地跑的测试副本，并立刻渲染一遍
  try {
    execFileSync(process.execPath, [path.join(HERE, 'build-obf.mjs'), '--test'], { stdio: 'inherit' });
    try { execFileSync(process.execPath, [path.join(HERE, 'src', 'test-obf.mjs')], { stdio: 'inherit' }); } catch (e) { console.log('（本地渲染测试跳过：src/test-obf.mjs 不存在或失败）'); }
  } catch (e) {
    console.log('本地渲染失败，先别部署:', e.message);
    process.exitCode = 3;
    return;
  }

  if (DEPLOY) {
    console.log('\n推送线上 …');
    execFileSync(process.execPath, [path.join(HERE, 'deploy.mjs'), '--code'], { stdio: 'inherit' });
  } else {
    console.log('\n渲染正常。部署: node proxyhub/deploy.mjs --code（或下次带 --deploy）');
  }
};

main().catch((e) => { console.error('FAILED:', e.message); process.exit(1); });
