// 拼装：上游混淆主体 + 日报补丁 + 界面补丁 → dist/worker.obf.js（可直接部署）
// 用法：node build-obf.mjs            生成 dist/worker.obf.js
//       node build-obf.mjs --test     额外生成 src/obf-test.mjs（本地 node 里能 import 的副本）
import fs from 'node:fs';
import path from 'node:path';

const HERE = import.meta.dirname;
const OBF = process.env.OBF_SRC || path.join(HERE, 'src', 'worker.base.js');
const PATCH = path.join(HERE, 'report-patch.js');
const UI = path.join(HERE, 'ui-patch.js');
const GEO = path.join(HERE, 'geo-patch.js');
const PLAY = path.join(HERE, 'play-patch.js');
const OUT = path.join(HERE, 'dist', 'worker.obf.js');

const obfRaw = fs.readFileSync(OBF, 'utf8');
const patch = fs.readFileSync(PATCH, 'utf8');
const ui = fs.readFileSync(UI, 'utf8');
const geo = fs.readFileSync(GEO, 'utf8');
const play = fs.readFileSync(PLAY, 'utf8');

// 地理围栏靠「把主体唯一的 export default 换成可引用变量」实现，替换前必须精确成立
if ((obfRaw.match(/export\s+default/g) || []).length !== 1) {
  throw new Error('混淆主体里 export default 不是恰好 1 处，geo 包装无法安全替换');
}
if (!/export\s+default\s*\{\s*async\s*'fetch'\s*\(/.test(obfRaw)) {
  throw new Error("export default 不是 {async 'fetch'(…)} 形态，geo 包装需重写");
}
const obf = obfRaw.replace(/export\s+default\s*\{/, 'const __phUpstream={');
if (obf === obfRaw) throw new Error('主体 export default 替换失败');

// 体检：补丁靠这几个顶层声明活着，上游一改就得先看这里
if (!/function htmlResponse\s*\(/.test(obf)) throw new Error('混淆主体里没找到 function htmlResponse，UI 补丁会失效');
if (/const\s+htmlResponse\s*=|let\s+htmlResponse\s*=/.test(obf)) throw new Error('htmlResponse 不是可重赋值的函数声明，UI 补丁需换策略');
if (!/async function buildDailyReport\s*\(/.test(obf)) throw new Error('混淆主体里没找到 async function buildDailyReport，日报补丁会失效');
if (/export\s*\{\s*buildDailyReport/.test(obf)) throw new Error('已有同名导出，同名覆盖会冲突');
if (!/async function recordPlayHit\s*\(/.test(obf)) throw new Error('混淆主体里没找到 async function recordPlayHit，播放去重补丁会失效');
if (/(?:const|let|var)\s+recordPlayHit\s*=/.test(obf)) throw new Error('recordPlayHit 不是可重赋值的函数声明，去重补丁需换策略');
// 4.1.7 结尾 `}}`，4.1.16 结尾 `}};` —— 允许一个尾分号（追加补丁前不动字节）
if (!/}\s*;?\s*$/.test(obf)) throw new Error('混淆主体结尾既不是 } 也不是 }; ，文件可能被截断');

const out = obf
  + '\n\n/* ==== 日报补丁（追加，混淆主体未改动）==== */\n' + patch
  + '\n\n/* ==== 界面补丁：登录页 + 漫画面板 + 地图格子（追加，混淆主体未改动）==== */\n' + ui
  + '\n\n/* ==== 地理围栏补丁：emby.qwwp.us.ci 仅允许 CN/TW/HK/JP/SG/US ==== */\n' + geo
  + '\n\n/* ==== 播放计数去重补丁：同节点 10 分钟只算一次起播 ==== */\n' + play;

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, out);
console.log('生成:', OUT);
console.log('  混淆主体:', obf.length, '字符 /', (Buffer.byteLength(obf) / 1048576).toFixed(2), 'MiB');
console.log('  日报补丁:', patch.length, '字符 / 界面补丁:', ui.length, '字符');
console.log('  播放去重补丁:', play.length, '字符');
console.log('  合计:', out.length, '字符 /', (Buffer.byteLength(out) / 1048576).toFixed(2), 'MiB');

if (process.argv.includes('--test')) {
  const stubDir = path.join(HERE, 'src');
  fs.writeFileSync(path.join(stubDir, 'cf-sockets-stub.mjs'), 'export function connect() { throw new Error("cloudflare:sockets stub"); }\n');
  const testFile = path.join(stubDir, 'obf-test.mjs');
  const testable = out.replace('"cloudflare:sockets"', '"./cf-sockets-stub.mjs"');
  if (testable === out) throw new Error('没找到 cloudflare:sockets 导入，测试副本无法本地加载');
  fs.writeFileSync(testFile, testable + '\nexport { buildDailyReport as __testReport, __xUsage as __testUsage, recordPlayHit as __testPlay };\n');
  console.log('测试副本:', testFile);
}
