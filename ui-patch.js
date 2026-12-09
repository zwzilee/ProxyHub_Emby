/* ==========================================================================
   ProxyHub UI 补丁（追加在混淆版 worker.js 末尾，日报补丁之后）
   --------------------------------------------------------------------------
   入口：htmlResponse(request, base, tag, lg) 是模块顶层函数声明，这里保存原函数、
         用同名赋值替换，按 tag 给页面塞 <style>/<script>。
         tag='landing' → 登录页（Emby 风格，Shadow DOM 隔离）
         tag='panel'   → 面板：漫画格子 + 数据统计搬进主页 + 日/夜双主题
   补丁不碰混淆主体：所有选择器都带 html[data-comic] 前缀，变量走 --cmi-*。
   ========================================================================== */

const __AVATAR = 'https://img.ixxxi.cc.cd/file/tg/1795874047458_IMG_20260917_094122_857.webp';

/* ------------------------------ 登录页（Emby 风格） ------------------------------ */
const __LOGIN_CSS = `
:host{all:initial}
#embyLogin{position:absolute;inset:0;overflow:auto;display:flex;flex-direction:column;
  font-family:"Roboto","Helvetica Neue",-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;
  font-size:15px;line-height:1.5;text-align:left;letter-spacing:0;writing-mode:horizontal-tb;
  color:#e6e9ee;background:#0d0f12}
#embyLogin *{box-sizing:border-box}
.em-bg{position:fixed;inset:0;z-index:0;pointer-events:none;
  background:
    radial-gradient(1100px 700px at 12% -10%, rgba(82,181,75,.22), transparent 62%),
    radial-gradient(900px 620px at 96% 108%, rgba(58,110,180,.20), transparent 60%),
    repeating-linear-gradient(90deg, rgba(255,255,255,.022) 0 1px, transparent 1px 88px),
    linear-gradient(180deg,#0e1114,#0a0c0f 70%,#0b0e11)}
.em-top{position:relative;z-index:1;display:flex;align-items:center;gap:10px;
  padding:22px clamp(18px,5vw,54px)}
.em-logo{width:30px;height:30px;border-radius:8px;display:grid;place-items:center;
  background:linear-gradient(160deg,#52b54b,#2f7d2b);color:#fff;font-size:14px;
  box-shadow:0 6px 16px rgba(82,181,75,.28)}
.em-top b{font-size:15px;font-weight:600;letter-spacing:.02em}
.em-top i{font-style:normal;font-size:10.5px;letter-spacing:.2em;color:#6e7885;
  border:1px solid #262b33;border-radius:4px;padding:3px 6px;margin-left:2px}
.em-top .em-ver{margin-left:auto;font-size:11px;color:#6e7885}
.em-main{position:relative;z-index:1;flex:1;display:grid;place-items:center;
  padding:clamp(16px,4vh,44px) clamp(16px,5vw,54px) clamp(28px,6vh,64px)}
.em-card{width:100%;max-width:420px;background:#15181d;border:1px solid #252a32;border-radius:10px;
  padding:30px clamp(22px,3vw,32px) 26px;box-shadow:0 24px 60px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.02) inset}
.em-avatar{width:64px;height:64px;border-radius:50%;overflow:hidden;margin:0 auto 16px;
  background:#20242b;border:1px solid #2e343d;display:grid;place-items:center;
  font-size:22px;color:#52b54b;font-weight:700}
.em-avatar img{width:100%;height:100%;object-fit:cover;display:block}
.em-card h1{margin:0;text-align:center;font-size:19px;font-weight:600;letter-spacing:.01em}
.em-sub{margin:7px 0 24px;text-align:center;font-size:12.5px;color:#8d97a4}
.em-label{display:block;font-size:11.5px;font-weight:600;letter-spacing:.08em;color:#9aa4b1;
  text-transform:uppercase;margin:0 0 7px}
.em-input,.em-select{width:100%;background:#0f1216;border:1px solid #2a3038;border-radius:6px;
  color:#e8ebef;font-size:14px;padding:12px 13px;outline:none;transition:.16s;
  font-family:inherit;margin-bottom:16px}
.em-input:focus,.em-select:focus{border-color:#52b54b;box-shadow:0 0 0 3px rgba(82,181,75,.16);background:#0e1114}
.em-input::placeholder{color:#5b6470}
.em-select{appearance:none;cursor:pointer;
  background-image:linear-gradient(45deg,transparent 49%,#7f8895 50%),linear-gradient(-45deg,transparent 49%,#7f8895 50%);
  background-position:calc(100% - 17px) 55%,calc(100% - 12px) 55%;background-size:5px 5px,5px 5px;background-repeat:no-repeat}
.em-hint{margin:-9px 0 18px;font-size:11.5px;color:#6f7885}
.em-btn{width:100%;border:0;border-radius:6px;padding:13px 18px;cursor:pointer;
  background:#52b54b;color:#08120a;font-size:14.5px;font-weight:700;letter-spacing:.06em;
  transition:.16s;box-shadow:0 8px 20px rgba(82,181,75,.22);font-family:inherit}
.em-btn:hover{background:#5cc254}
.em-btn:active{transform:translateY(1px)}
.em-btn[disabled]{opacity:.6;cursor:default;box-shadow:none}
.em-err{min-height:17px;margin:10px 0 0;font-size:12.5px;color:#e8756a;text-align:center}
.em-foot{margin:18px 0 0;padding-top:15px;border-top:1px solid #21262d;text-align:center;
  font-size:11.5px;color:#6b7480}
@media (max-width:520px){.em-card{padding:24px 18px 20px}.em-card h1{font-size:17px}}
/* ---- 四格漫画风（登录页也并入同一套视觉） ---- */
#embyLogin{--p:#f2ede0;--c:#fffdf7;--ink:#141210;--tx:#1b1813;--sub:#5f5748;--sh:rgba(20,17,15,.9);
  background-color:var(--p)!important;
  background-image:radial-gradient(rgba(20,17,15,.055) 1px,transparent 1px),radial-gradient(rgba(20,17,15,.055) 1px,transparent 1px)!important;
  background-size:16px 16px,16px 16px!important;background-position:0 0,8px 8px!important;color:var(--tx)}
:host-context(.dark) #embyLogin{--p:#16151b;--c:#1f1e26;--ink:#f0eade;--tx:#eae4d8;--sub:#a9a294;--sh:rgba(0,0,0,.7)}
.em-bg{display:none!important}
.em-top{background:var(--c)!important;border-bottom:3px solid var(--ink)!important;box-shadow:0 3px 0 var(--sh)!important;padding:14px clamp(16px,4vw,40px)!important}
.em-logo{background:var(--ink)!important;color:var(--p)!important;border:2px solid var(--ink)!important;border-radius:4px!important;box-shadow:none!important;font-weight:900}
.em-top b{color:var(--ink)!important;font-weight:900!important}
.em-top i{color:var(--tx)!important;border:1.5px solid var(--ink)!important;border-radius:4px!important}
.em-top .em-ver{color:var(--sub)!important}
.em-card{background:var(--c)!important;border:2.5px solid var(--ink)!important;border-radius:6px!important;
  box-shadow:6px 6px 0 var(--sh)!important;transform:rotate(-.4deg);max-width:440px}
.em-card h1{color:var(--ink)!important;font-weight:900!important}
.em-sub{color:var(--sub)!important}
.cm-num{display:inline-block;margin:0 0 12px;padding:2px 8px;font-size:11px;font-weight:800;letter-spacing:.06em;
  background:var(--ink);color:var(--p);border-radius:4px}
.em-avatar{border:2px solid var(--ink)!important;border-radius:6px!important;background:var(--c)!important;color:#2f7d2b}
.em-label{color:var(--ink)!important;font-weight:800!important}
.em-input,.em-select{background:var(--c)!important;border:2px solid var(--ink)!important;border-radius:5px!important;
  color:var(--tx)!important;font-weight:600!important}
.em-input:focus,.em-select:focus{box-shadow:2px 2px 0 var(--sh)!important;border-color:var(--ink)!important}
.em-input::placeholder{color:var(--sub)!important;opacity:.8}
.em-hint{color:var(--sub)!important}
.em-btn{background:#ffd84d!important;color:#141210!important;border:2.5px solid var(--ink)!important;border-radius:5px!important;
  box-shadow:3px 3px 0 var(--sh)!important;font-weight:900!important;letter-spacing:.1em}
.em-btn:hover{background:#ffdf6e!important;transform:translate(-1px,-1px);box-shadow:4px 4px 0 var(--sh)!important}
.em-btn[disabled]{opacity:.7!important;box-shadow:2px 2px 0 var(--sh)!important}
.em-err{color:#c8352c!important;font-weight:700}
.em-foot{border-top:2px dashed color-mix(in srgb, var(--ink) 38%, transparent)!important;color:var(--sub)!important}
`;

const __LOGIN_JS = `
(function(){
  if (document.getElementById('embyHost')) return;
  var CSS = ${JSON.stringify(__LOGIN_CSS)};
  var AV = ${JSON.stringify(__AVATAR)};

  var html = ''
    + '<div class="em-bg"></div>'
    + '<header class="em-top"><span class="em-logo">\\u25b6</span><b>Emby \\u53cd\\u4ee3</b><i>PROXY</i>'
    +   '<span class="em-ver">\\u7ba1\\u7406\\u63a7\\u5236\\u53f0</span></header>'
    + '<main class="em-main"><section class="em-card">'
    +   '<div class="em-avatar" id="emAvatar"><img src="' + AV + '" alt="" referrerpolicy="no-referrer"'
    +     ' onerror="this.parentNode.textContent=\\'E\\'"></div>'
    +   '<h1>\\u767b\\u5f55\\u5230 Emby \\u53cd\\u4ee3</h1>'
    +   '<p class="em-sub">\\u7ba1\\u7406\\u53cd\\u4ee3\\u8282\\u70b9\\u3001\\u7ebf\\u8def\\u4e0e\\u6d41\\u91cf\\u7edf\\u8ba1</p>'
    +   '<form id="emForm" autocomplete="on">'
    +     '<label class="em-label" for="emPass">\\u7ba1\\u7406\\u5458\\u5bc6\\u7801</label>'
    +     '<input class="em-input" id="emPass" type="password" placeholder="\\u8bf7\\u8f93\\u5165\\u5bc6\\u7801" autocomplete="current-password">'
    +     '<label class="em-label" for="emKeep">\\u767b\\u5f55\\u6709\\u6548\\u671f</label>'
    +     '<select class="em-select" id="emKeep"><option value="1">1 \\u5929</option>'
    +       '<option value="7">7 \\u5929</option><option value="30">30 \\u5929</option></select>'
    +     '<p class="em-hint">\\u516c\\u5171\\u8bbe\\u5907\\u5efa\\u8bae\\u9009 1 \\u5929\\uff0c\\u7528\\u5b8c\\u5c31\\u9000\\u51fa\\u3002</p>'
    +     '<button class="em-btn" type="submit" id="emGo">\\u767b\\u5f55</button>'
    +     '<p class="em-err" id="emErr"></p>'
    +   '</form>'
    +   '<p class="em-foot">\\u4ec5\\u9650\\u7ba1\\u7406\\u5458\\u8bbf\\u95ee \\u00b7 \\u5bc6\\u7801\\u4e0d\\u4f1a\\u88ab\\u4e0a\\u4f20</p>'
    + '</section></main>';

  var host = document.createElement('div');
  host.id = 'embyHost';
  /* 默认不出现：首页/落地页正常看内容，只有点了「登录面板 / 管理控制台」才盖上登录层 */
  host.style.cssText = 'position:fixed;inset:0;z-index:99990;margin:0;padding:0;display:none';
  var root = host.attachShadow({ mode: 'open' });
  root.innerHTML = '<style>' + CSS + '<\/style><div id="embyLogin">' + html + '</div>';
  // 漫画风编号：和面板同一套「第 N 格」
  try {
    var cardEl = root.querySelector('.em-card');
    if (cardEl && !cardEl.querySelector('.cm-num')) {
      var badge = document.createElement('span');
      badge.className = 'cm-num';
      badge.textContent = '第 1 格';
      cardEl.insertBefore(badge, cardEl.firstChild);
    }
  } catch (e) {}
  (document.body || document.documentElement).appendChild(host);

  var pass = root.getElementById('emPass');
  var err = root.getElementById('emErr');
  var go = root.getElementById('emGo');

  root.getElementById('emForm').addEventListener('submit', async function(e){
    e.preventDefault();
    var v = pass.value.trim();
    if (!v) { err.textContent = '\\u8bf7\\u8f93\\u5165\\u5bc6\\u7801'; pass.focus(); return; }
    err.textContent = '';
    go.disabled = true;
    go.textContent = '\\u767b\\u5f55\\u4e2d\\u2026';
    try {
      var r = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pass: v }) });
      var d = await r.json();
      if (d && d.success) { host.style.display = 'none'; location.replace('/'); return; }
      err.textContent = (d && d.error) || '\\u5bc6\\u7801\\u9519\\u8bef';
    } catch (x) { err.textContent = '\\u7f51\\u7edc\\u5f02\\u5e38\\uff0c\\u8bf7\\u91cd\\u8bd5'; }
    go.disabled = false;
    go.textContent = '\\u767b\\u5f55';
  });

  var open = function(){
    host.style.display = 'block';
    document.documentElement.style.overflow = 'hidden';
    setTimeout(function(){ try{ pass.focus(); }catch(e){} }, 120);
  };
  var shut = function(){
    host.style.display = 'none';
    document.documentElement.style.overflow = '';
  };
  /* 已经登录过就直接进面板，没登录才弹这张登录卡 */
  var logged = false;
  try {
    fetch('/api/me', { credentials: 'same-origin' }).then(function(r){ return r.json(); }).then(function(j){
      if (j && j.success) logged = true;
    }).catch(function(){});
  } catch (e) {}

  /* 点击「登录面板 / 管理控制台 / 进入」这类入口才打开；#enter 锚点也拦下来 */
  var HINT = /\\u767b\\u5f55\\u9762\\u677f|\\u7ba1\\u7406\\u63a7\\u5236\\u53f0|\\u8fdb\\u5165\\u63a7\\u5236\\u53f0|\\u767b\\u5f55\\u540e\\u53f0/;
  document.addEventListener('click', function(e){
    if (e.target && e.target.closest && e.target.closest('#embyHost')) return;
    var t = e.target, node = null;
    while (t && t !== document.body) {
      if (t.nodeType === 1) {
        var txt = (t.textContent || '').trim();
        if (HINT.test(txt) && txt.length < 24) { node = t; break; }
        if (t.tagName === 'A' && /(^|\\/)panel(\\/|$|\\?)/.test(t.getAttribute('href') || '')) { node = t; break; }
        if (t.tagName === 'A' && (t.getAttribute('href') || '') === '#enter') { node = t; break; }
      }
      t = t.parentElement;
    }
    if (!node) return;
    var href = node.getAttribute && node.getAttribute('href');
    if (href && href.indexOf('#') < 0) return; /* 真要去别的地方就让它去 */
    e.preventDefault();
    if (logged) { location.href = '/'; return; }
    open();
  }, true);
  root.querySelector('#embyLogin').addEventListener('click', function(e){
    if (e.target && e.target.classList && e.target.classList.contains('em-bg')) shut();
  });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') shut(); });

  setTimeout(function(){ if (location.hash === '#login') open(); }, 60);
})();
`;

/* ------------------------------ 面板 ------------------------------ */
const __COMIC_CSS = `
html[data-comic]{
  --cmi-paper:#f2ede0; --cmi-card:#fffdf7; --cmi-ink:#141210; --cmi-text:#1b1813; --cmi-sub:#5f5748;
  --cmi-line:#141210; --cmi-shadow:rgba(20,17,15,.9); --cmi-soft:#ece5d3; --cmi-accent:#7c3aed;
  --cmi-hi:#fff3cd; --cmi-dot:rgba(20,17,15,.055); --cmi-radius:6px;
}
html[data-comic].dark{
  --cmi-paper:#16151b; --cmi-card:#1f1e26; --cmi-ink:#f0eade; --cmi-text:#eae4d8; --cmi-sub:#a9a294;
  --cmi-line:#e7e0d1; --cmi-shadow:rgba(0,0,0,.7); --cmi-soft:#27262f; --cmi-accent:#b794ff;
  --cmi-hi:#2b2820; --cmi-dot:rgba(255,255,255,.055);
}
html[data-comic] body{
  background-color:var(--cmi-paper)!important;color:var(--cmi-text)!important;
  background-image:radial-gradient(var(--cmi-dot) 1px, transparent 1px),radial-gradient(var(--cmi-dot) 1px, transparent 1px)!important;
  background-size:16px 16px,16px 16px!important;background-position:0 0,8px 8px!important;
  min-height:100vh;
}
html[data-comic] body::before,html[data-comic] body::after{display:none!important}
html[data-comic] body #accountModal{display:none!important}
  html[data-comic] body .dm-layer{display:none!important}
html[data-comic]{background:var(--cmi-paper)!important}
html[data-comic] body{overflow-x:hidden!important;overflow-y:visible!important;height:auto!important}
html[data-comic] body h1,html[data-comic] body h2,html[data-comic] body h3,
html[data-comic] body h1 *,html[data-comic] body h2 *,html[data-comic] body h3 *{
  -webkit-text-fill-color:currentColor!important;background-image:none!important;
  color:var(--cmi-ink)!important;text-shadow:none!important;
}
html[data-comic] body .hero-chip,html[data-comic] body .hero-chip *{color:var(--cmi-text)!important}

/* 顶栏 */
html[data-comic] body .topbar{
  background:var(--cmi-card)!important;border-bottom:3px solid var(--cmi-line)!important;
  box-shadow:0 3px 0 var(--cmi-shadow)!important;
}
html[data-comic] body .topbar-brand,html[data-comic] body .topbar-title{color:var(--cmi-ink)!important;font-weight:800!important}
html[data-comic] body .topbar-title small,html[data-comic] body .rtt-pill{color:var(--cmi-sub)!important}
html[data-comic] body .topbar-logo{overflow:hidden;border-radius:8px}
html[data-comic] body .topbar-logo img{width:100%;height:100%;object-fit:cover;display:block}

/* 卡片 */
html[data-comic] body .card,html[data-comic] body .chart-panel,html[data-comic] body .modal-box{
  background:var(--cmi-card)!important;color:var(--cmi-text)!important;
  border:2.5px solid var(--cmi-line)!important;border-radius:var(--cmi-radius)!important;
  box-shadow:4px 4px 0 var(--cmi-shadow)!important;
}
html[data-comic] body .card:hover{box-shadow:6px 6px 0 var(--cmi-shadow)!important}
html[data-comic] body .card>.card-header{
  border-bottom:2px dashed color-mix(in srgb, var(--cmi-line) 38%, transparent)!important;
  padding-bottom:8px!important;margin-bottom:12px!important;
}
html[data-comic] body .card h2,html[data-comic] body .card h3,html[data-comic] body .card-header h2{
  color:var(--cmi-ink)!important;font-weight:800!important;font-size:17px!important;
}
html[data-comic] body .card h2 span,html[data-comic] body .card-header h2 b{color:var(--cmi-ink)!important}
html[data-comic] body .card-sub{color:var(--cmi-sub)!important;font-weight:600!important}

/* 网格：两列，间距收紧；右列地图跨行，第 6/7 格并排，第 8 格通栏 */
html[data-comic] body #view-nodes.active{
  display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1.08fr)!important;
  gap:10px!important;align-items:start!important;
}
html[data-comic] body #view-nodes>#deploy-card{grid-column:1/-1!important}
html[data-comic] body #view-nodes>.mode-cards-card{grid-column:1!important;grid-row:2!important;align-self:start!important}
html[data-comic] body #view-nodes>#cmiStatsCard{grid-column:1!important;grid-row:3!important;align-self:start!important}
html[data-comic] body #view-nodes>#cmiDataCard{grid-column:1!important}
html[data-comic] body #view-nodes>#cmiStatusCard{grid-column:2!important}
html[data-comic] body #view-nodes>#cmiTrendCard{grid-column:1!important}
html[data-comic] body #view-nodes>#cmiPieCard{grid-column:2!important}
html[data-comic] body #view-nodes>#cmiHeatCard{grid-column:1!important}
html[data-comic] body #view-nodes>#cmiTop5Card{grid-column:2!important}
html[data-comic] body #view-nodes>#cmiPlayerCard,
html[data-comic] body #view-nodes>#cmiLogCard{grid-column:1/-1!important}
html[data-comic] body #view-nodes>#cmiDataCard,
html[data-comic] body #view-nodes>#cmiStatusCard,
html[data-comic] body #view-nodes>#cmiTrendCard,
html[data-comic] body #view-nodes>#cmiPieCard,
html[data-comic] body #view-nodes>#cmiHeatCard,
html[data-comic] body #view-nodes>#cmiTop5Card,
html[data-comic] body #view-nodes>#cmiPlayerCard,
html[data-comic] body #view-nodes>#cmiLogCard{align-self:start!important}
/* 全部卡片按内容高度收，不再被同行最高的卡拉出底部一大片空洞 */
html[data-comic] body #view-nodes{align-items:start!important}
html[data-comic] body .cmi-data-body{align-content:start!important;grid-auto-rows:min-content!important}
/* 第 7 格一个卡里放两块图（状态码 + 分时），横向并排 */
html[data-comic] body #cmiStatusCardBody{
  display:flex!important;flex-wrap:wrap!important;gap:10px!important;align-items:stretch!important}
html[data-comic] body #cmiStatusCardBody>.chart-panel{flex:1 1 240px!important;min-width:0!important}
/* 数据卡内部：容器统一，子块更紧凑 */
html[data-comic] body #view-nodes>.card{min-width:0!important;max-width:100%!important}
html[data-comic] body #heatmapContainer,
html[data-comic] body #heatmapGrid{max-width:100%!important;overflow-x:auto!important;min-width:0!important}
html[data-comic] body #view-nodes .table-wrapper{max-width:100%!important;overflow-x:auto!important}
html[data-comic] body .cmi-data-body{display:grid;gap:8px}
html[data-comic] body .cmi-data-body>div{
  border:2px solid var(--cmi-line)!important;border-radius:6px!important;background:var(--cmi-card)!important;
  box-shadow:2px 2px 0 var(--cmi-shadow)!important;padding:10px 12px!important;margin:0!important}
html[data-comic] body .cmi-data-body>div:empty{display:none!important}
html[data-comic] body .cmi-data-body>h3{
  margin:0!important;font-size:13px!important;font-weight:800!important;color:var(--cmi-ink)!important}
html[data-comic] body .cmi-data-body .chart-panel{
  border:2px solid var(--cmi-line)!important;border-radius:6px!important;background:var(--cmi-card)!important;
  box-shadow:2px 2px 0 var(--cmi-shadow)!important;padding:8px 10px!important;flex:1;min-width:min(280px,100%)}
html[data-comic] body .cmi-data-body .chart-panel canvas{max-height:160px}
html[data-comic] body #cfQuotaCard{
  background:var(--cmi-card)!important;border:2px solid var(--cmi-line)!important;box-shadow:2px 2px 0 var(--cmi-shadow)!important;
  padding:10px 12px!important;margin:0!important}
html[data-comic] body #cfQuotaCard>div:first-child>span{color:var(--cmi-ink)!important;font-weight:800!important}
html[data-comic] body #cfQuotaBar{height:100%!important;background:repeating-linear-gradient(135deg,#ffd84d 0 6px,#ffe89a 6px 12px)!important}
html[data-comic] body #cfQuotaDetail,
html[data-comic] body #geoSummary,
html[data-comic] body #heatmapSummary{color:var(--cmi-sub)!important}
html[data-comic] body .cmi-data-body .table-wrapper{
  border:2px solid var(--cmi-line)!important;border-radius:6px!important;background:var(--cmi-card)!important;
  box-shadow:2px 2px 0 var(--cmi-shadow)!important;max-height:360px;overflow:auto}

html[data-comic] body #cmiDataCard table th{background:var(--cmi-soft)!important;color:var(--cmi-ink)!important}
html[data-comic] body #cmiDataCard #heatmapContainer{border:2px solid var(--cmi-line)!important;border-radius:6px!important;background:var(--cmi-card)!important;box-shadow:2px 2px 0 var(--cmi-shadow)!important}
html[data-comic] body #cmiDataCard #top5-simple-container h3{margin:6px 0 8px!important;font-size:13px!important}
html[data-comic] body #dashboardModal .modal-box{max-width:1000px}/* 模式卡：横排（图标+计数在左，名称在右，说明整行） */
html[data-comic] body #view-nodes>.mode-cards-card .mode-cards{
  grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:10px!important}
html[data-comic] body #view-nodes>.mode-cards-card .mode-cards>div{
  display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:4px 8px!important;
  padding:9px 11px!important;min-height:0!important;background:var(--cmi-card)!important;
  border:2px solid var(--cmi-line)!important;border-radius:5px!important;
  box-shadow:2px 2px 0 var(--cmi-shadow)!important;border-top:2px solid var(--cmi-line)!important;
}
html[data-comic] body #view-nodes>.mode-cards-card .mode-cards>div:hover{transform:translate(-1px,-1px);box-shadow:3px 3px 0 var(--cmi-shadow)!important}
html[data-comic] body #view-nodes>.mode-cards-card .mode-cards>div>.sf-toggle{
  position:absolute!important;width:1px!important;height:1px!important;opacity:0!important;pointer-events:none!important}
html[data-comic] body #view-nodes>.mode-cards-card .mc-top{
  order:1;flex:0 0 auto;display:flex!important;align-items:center!important;gap:5px!important}
html[data-comic] body #view-nodes>.mode-cards-card .mc-top .sf-icon{color:var(--mc,#141210)!important;display:flex}
html[data-comic] body #view-nodes>.mode-cards-card .mc-top .sf-icon svg{width:15px!important;height:15px!important}
html[data-comic] body #view-nodes>.mode-cards-card .mc-count{
  font-size:10px!important;font-weight:800!important;padding:0 5px!important;line-height:16px;
  border:1.5px solid var(--cmi-line)!important;border-radius:999px!important;
  background:var(--cmi-soft)!important;color:var(--cmi-text)!important}
html[data-comic] body #view-nodes>.mode-cards-card .mc-name{
  order:2;margin:0!important;font-size:13px!important;font-weight:800!important;color:var(--cmi-ink)!important}
html[data-comic] body #view-nodes>.mode-cards-card .mc-desc{
  order:3;flex:1 0 100%;margin:0!important;font-size:10.5px!important;line-height:1.35!important;color:var(--cmi-sub)!important}html[data-comic] body #view-nodes>#cmiGeoCard{grid-column:2!important;grid-row:2 / 4!important;align-self:stretch!important}
html[data-comic] body #view-nodes>.cmi-wide,
html[data-comic] body #view-nodes>.card:has(#list-grid),
html[data-comic] body #view-nodes>.card:has(.table-wrapper),
html[data-comic] body #view-nodes>.card:has(.node-grid){grid-column:1/-1!important;grid-row:auto!important}
html[data-comic] body #view-nodes>.card{transform:rotate(-.25deg)}
html[data-comic] body #view-nodes>.card:nth-child(2n){transform:rotate(.28deg)}
html[data-comic] body #view-nodes>.card:hover{transform:rotate(0)!important}
@media (max-width:980px){
  html[data-comic] body #view-nodes.active.page-view{grid-template-columns:minmax(0,1fr)!important}
  html[data-comic] body #view-nodes.active.page-view>#cmiStatsCard{grid-row:auto!important}
  html[data-comic] body #view-nodes.active.page-view>#cmiGeoCard,
  html[data-comic] body #view-nodes.active.page-view>#cmiDataCard,
  html[data-comic] body #view-nodes.active.page-view>#cmiStatusCard,
  html[data-comic] body #view-nodes.active.page-view>#cmiTrendCard,
  html[data-comic] body #view-nodes.active.page-view>#cmiPieCard,
  html[data-comic] body #view-nodes.active.page-view>#cmiHeatCard,
  html[data-comic] body #view-nodes.active.page-view>#cmiTop5Card{grid-column:1/-1!important;grid-row:auto!important}
}

/* 编号徽章 */
html[data-comic] body .cmi-num{
  display:inline-block;margin:0 0 10px;padding:2px 8px;font-size:11px;font-weight:800;letter-spacing:.06em;
  color:var(--cmi-paper);background:var(--cmi-ink);border-radius:4px;
}
html[data-comic] body .hero-card>.cmi-num{margin-left:0}

/* 按钮 / 输入 */
html[data-comic] body .btn-submit,html[data-comic] body .btn-primary,
html[data-comic] body .chip,html[data-comic] body .tb-icon-btn{
  background:var(--cmi-hi)!important;color:var(--cmi-text)!important;
  border:2px solid var(--cmi-line)!important;border-radius:5px!important;
  box-shadow:2px 2px 0 var(--cmi-shadow)!important;font-weight:700!important;
}
html[data-comic] body .btn-submit:hover,html[data-comic] body .chip:hover,html[data-comic] body .tb-icon-btn:hover{
  transform:translate(-1px,-1px);box-shadow:3px 3px 0 var(--cmi-shadow)!important;
}
html[data-comic] body .btn-submit:active,html[data-comic] body .chip:active{transform:translate(1px,1px);box-shadow:1px 1px 0 var(--cmi-shadow)!important}
/* 所有按钮统一成贴纸：原来 .purge-mini/.btn-ghost/.tp-button 还带着上游的拟物双阴影，
   尺寸也各不相同（22 / 31 / 43px 高），看着像贴图贴歪了 —— 这里一次性抹平 */
html[data-comic] body #view-nodes button,
html[data-comic] body #view-nodes .tp-button,
html[data-comic] body #view-settings button,
html[data-comic] body .modal-box button,
html[data-comic] body .modal-mask button{
  min-height:32px!important;height:auto!important;max-height:none!important;
  padding:6px 12px!important;font-size:12.5px!important;line-height:1.25!important;letter-spacing:0!important;
  background-image:none!important;background-color:var(--cmi-hi)!important;color:var(--cmi-text)!important;
  border:2px solid var(--cmi-line)!important;border-radius:5px!important;
  box-shadow:2px 2px 0 var(--cmi-shadow)!important;text-shadow:none!important;
  display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:6px!important;
  overflow:visible!important;white-space:nowrap!important;vertical-align:middle!important;
}
html[data-comic] body #view-nodes .btn-submit,
html[data-comic] body #view-nodes .btn-primary,
html[data-comic] body .modal-box .btn-submit{background-color:var(--cmi-hi)!important;color:var(--cmi-ink)!important;font-weight:800!important}
/* 上游给主按钮和批量按钮的紫色文字/渐变底，一律按主题贴纸来 */
html[data-comic] body #view-nodes .btn-submit *,
html[data-comic] body #view-nodes .btn-primary *,
html[data-comic] body #view-nodes button *{color:inherit!important;background:transparent!important}
html[data-comic] body #view-nodes .geo-mode-btn.active{background-color:var(--cmi-accent)!important;color:#fff!important}
html[data-comic] body #view-nodes .purge-mini{min-height:30px!important;padding:5px 10px!important;font-size:12px!important}
html[data-comic] body #view-nodes button:hover,
html[data-comic] body #view-nodes .tp-button:hover{transform:translate(-1px,-1px);box-shadow:3px 3px 0 var(--cmi-shadow)!important}
html[data-comic] body #view-nodes button:active{transform:translate(1px,1px)!important;box-shadow:1px 1px 0 var(--cmi-shadow)!important}
html[data-comic] body #view-nodes button svg,html[data-comic] body #view-nodes .tp-button svg{width:15px!important;height:15px!important;flex:0 0 auto!important}
/* 下拉框：给右侧箭头留位置，不然文字被箭头压住 */
html[data-comic] body #view-nodes select,
html[data-comic] body .modal-box select{padding:6px 30px 6px 10px!important;min-height:32px!important;font-size:12.5px!important}
/* 上游 .tp-button 自带一层绝对定位的浅色渐变 ::before（z-index:-1 + 白边阴影），
   贴纸边框外面那圈灰白椭圆就是它 —— 全部关掉 */
html[data-comic] body .tp-button::before,
html[data-comic] body .tp-button::after,
html[data-comic] body #view-nodes button::before,
html[data-comic] body #view-nodes button::after,
html[data-comic] body .modal-box button::before,
html[data-comic] body .modal-box button::after,
html[data-comic] body .close-x::before,
html[data-comic] body .close-x::after,
html[data-comic] body .ds-dock-item::before,
html[data-comic] body .ds-dock-item::after{display:none!important;content:none!important;background:none!important;box-shadow:none!important}
/* Emby 节点卡：底色/背景图由设置页控制；卡片默认按内容完整撑开，不再被固定高度截断 */
html[data-comic] body .emby-card{
  background-color:var(--cmi-emby-bg,var(--cmi-card))!important;
  background-image:linear-gradient(rgba(255,255,255,.72),rgba(255,255,255,.5)),var(--cmi-emby-img,url("https://img.ixxxi.cc.cd/file/dc/XqdeWRA8.webp"))!important;
  background-size:cover,cover!important;background-position:center,center!important;background-repeat:no-repeat,no-repeat!important;
  height:auto!important}
html[data-comic] body .cmi-style-body{display:flex!important;flex-direction:column!important;gap:10px!important}
/* 节点抽屉里的「卡片外观」 */
html[data-comic] body .cmi-look{margin-top:14px!important;padding-top:12px!important;border-top:1px dashed var(--cmi-line)!important}
html[data-comic] body .cmi-look p{margin:0 0 8px!important;font-size:12px!important;color:var(--cmi-sub)!important}
html[data-comic] body .cmi-look-row{display:flex!important;align-items:center!important;gap:8px!important;flex-wrap:wrap!important;margin-bottom:8px!important}
/* 轻提示 */
#cmiToast{
  position:fixed!important;left:50%!important;bottom:96px!important;transform:translate(-50%,14px)!important;
  padding:9px 16px!important;border:2px solid #14110f!important;border-radius:6px!important;
  background:#ffd84d!important;color:#14110f!important;font:800 13px/1.3 system-ui,sans-serif!important;
  box-shadow:3px 3px 0 #14110f!important;opacity:0!important;pointer-events:none!important;
  transition:opacity .18s,transform .18s!important;z-index:99999!important}
#cmiToast.on{opacity:1!important;transform:translate(-50%,0)!important}
/* 账户弹窗的内容已经搬进设置页，遮罩留着只会挡视线 */

html[data-comic] body .cmi-row{display:flex!important;align-items:center!important;gap:8px!important;flex-wrap:wrap!important}
html[data-comic] body .cmi-lab{font-size:12.5px!important;font-weight:800!important;min-width:52px!important;color:var(--cmi-ink)!important}
html[data-comic] body .cmi-sw{
  width:26px!important;height:26px!important;min-height:0!important;padding:0!important;border-radius:5px!important;
  border:2px solid var(--cmi-line)!important;box-shadow:2px 2px 0 var(--cmi-shadow)!important;cursor:pointer!important}
html[data-comic] body .cmi-sw:hover{transform:translate(-1px,-1px)!important}
/* 底栏：灰色胶囊容器整个去掉，只留三个主题贴纸按钮 */
html[data-comic] body .ds-dock{
  background:none!important;border:none!important;box-shadow:none!important;
  backdrop-filter:none!important;-webkit-backdrop-filter:none!important;
  padding:0!important;gap:10px!important;width:auto!important;max-width:none!important;
  display:flex!important;justify-content:center!important;align-items:center!important;
}
html[data-comic] body .ds-dock-item{
  flex:0 0 auto!important;min-width:112px!important;height:46px!important;
  flex-direction:row!important;gap:8px!important;padding:0 16px!important;
  background:var(--cmi-hi)!important;color:var(--cmi-text)!important;
  border:2.5px solid var(--cmi-line)!important;border-radius:6px!important;
  box-shadow:3px 3px 0 var(--cmi-shadow)!important;
  font-size:12.5px!important;font-weight:800!important;letter-spacing:0!important;
}
html[data-comic] body .ds-dock-item svg{width:18px!important;height:18px!important;fill:currentColor!important}
html[data-comic] body .ds-dock-item:hover{transform:translate(-1px,-1px)!important;box-shadow:4px 4px 0 var(--cmi-shadow)!important}
html[data-comic] body .ds-dock-item.active,
html[data-comic] body.dark .ds-dock-item.active{
  background:var(--cmi-accent)!important;color:#fff!important;box-shadow:3px 3px 0 var(--cmi-shadow)!important}
html[data-comic] body .ds-dock-item.active svg,
html[data-comic] body .ds-dock-item.active span{fill:#fff!important;color:#fff!important}
@media (max-width:560px){
  html[data-comic] body .ds-dock{gap:6px!important}
  html[data-comic] body .ds-dock-item{min-width:0!important;padding:0 10px!important;font-size:11px!important}
}
html[data-comic] body input,html[data-comic] body select,html[data-comic] body textarea{
  background:var(--cmi-card)!important;color:var(--cmi-text)!important;
  border:2px solid var(--cmi-line)!important;border-radius:5px!important;
}
html[data-comic] body input:focus,html[data-comic] body select:focus,html[data-comic] body textarea:focus{
  outline:none!important;box-shadow:2px 2px 0 var(--cmi-shadow)!important;
}

/* 标签 / 表格 / 节点卡 */
html[data-comic] body .stat-pill,html[data-comic] body .badge,html[data-comic] body .tag,html[data-comic] body .hero-chip{
  background:var(--cmi-card)!important;color:var(--cmi-text)!important;
  border:1.5px solid var(--cmi-line)!important;border-radius:999px!important;
  box-shadow:2px 2px 0 var(--cmi-shadow)!important;font-weight:700!important;
}
html[data-comic] body .node-grid>div,html[data-comic] body .node-card,html[data-comic] body .emby-card{
  background-color:var(--cmi-emby-bg,var(--cmi-card))!important;border:2px solid var(--cmi-line)!important;
  border-radius:5px!important;box-shadow:3px 3px 0 var(--cmi-shadow)!important;
}
html[data-comic] body .node-grid>div:hover{transform:translate(-1px,-1px);box-shadow:4px 4px 0 var(--cmi-shadow)!important}
html[data-comic] body table{background:transparent!important}
html[data-comic] body th{color:var(--cmi-ink)!important;background:var(--cmi-soft)!important;font-weight:800!important}
html[data-comic] body th,html[data-comic] body td{border-color:color-mix(in srgb, var(--cmi-line) 34%, transparent)!important;color:var(--cmi-text)!important}
html[data-comic] body tr:hover td{background:var(--cmi-soft)!important}
html[data-comic] body .modal-mask{background:color-mix(in srgb, var(--cmi-ink) 55%, transparent)!important;backdrop-filter:none!important}
html[data-comic] body .modal-head{border-bottom:2px dashed color-mix(in srgb, var(--cmi-line) 38%, transparent)!important}
html[data-comic] body h1{font-weight:900!important;letter-spacing:-.02em!important;color:var(--cmi-ink)!important}
html[data-comic] body .hero-card{background:var(--cmi-card)!important}

/* 地图格 */
html[data-comic] body #cmiGeoCard .card-header{margin-bottom:10px!important}
#cmiGeoBody{display:flex;flex-direction:column;gap:10px}
#cmiGeoBody>div:first-child{
  margin:0!important;padding:8px!important;border:2px solid color-mix(in srgb, var(--cmi-line) 45%, transparent)!important;
  border-radius:6px!important;background:var(--cmi-card)!important;overflow:hidden;
}
#cmiGeoBody #geoStage3d,#cmiGeoBody #geoStageWorld,#cmiGeoBody #geoStageChina{
  width:100%!important;max-width:320px!important;margin:0 auto!important;
  height:auto!important;max-height:none!important;overflow:hidden!important;
}
#cmiGeoBody #geoStage3d{aspect-ratio:1/1;max-width:320px!important}
#cmiGeoBody canvas{display:block!important;width:100%!important;height:100%!important;max-width:100%!important}
#cmiGeoBody .stat-pills{gap:7px!important;flex-wrap:wrap!important}
#cmiGeoBody .stat-pill{font-size:11.5px!important;padding:4px 9px!important;border-width:1.5px!important;cursor:help}
#cmiGeoBody #geoSummary{font-size:11.5px!important;line-height:1.65!important;margin:2px 0 0!important;color:var(--cmi-sub)!important}
.cmi-geo-note{
  font-size:12.5px;line-height:1.7;padding:8px 10px;margin:0 0 10px;color:var(--cmi-text);
  border:1.5px dashed color-mix(in srgb, var(--cmi-line) 45%, transparent);border-radius:6px;background:var(--cmi-hi);
}
#cmiStatsCard .stat-pills{gap:7px!important;flex-wrap:wrap!important}
#cmiStatsCard .stat-pill{font-size:12px!important;padding:5px 10px!important;cursor:help}
#cmiStatsCard .cmi-stats-tip{margin:10px 0 0;font-size:11.5px;line-height:1.65;color:var(--cmi-sub)}

/* 设置页 / 账户卡 */
#cmiAccountCard .card-header{margin-bottom:6px}
html[data-comic] body .cmi-acc-tip{color:var(--cmi-sub)}

/* 底栏不压内容（底栏本身的样式在上面统一处理） */
html[data-comic] body .container{padding-bottom:16px!important}
html[data-comic] body .page-view.active{padding-bottom:132px!important}

/* 关掉节点卡的「液体效果」画布：它 hover 时会铺满整卡，把内容全遮住 */
html[data-comic] body canvas.sf-canvas{display:none!important;visibility:hidden!important;pointer-events:none!important}
html[data-comic] body .emby-card[data-sf-active="true"]{background-image:none!important}
html[data-comic] body .emby-card>.card-header,html[data-comic] body .emby-card>.node-summary,html[data-comic] body .emby-card>.node-detail{position:relative;z-index:2}

/* 节点卡：自定义底图时压一层奶白纱，文字加硬边投影（立体贴纸字） */
html[data-comic] body .emby-card{background-size:cover,cover!important;background-position:center,center!important}
html[data-comic] body .emby-card .card-title-group,
html[data-comic] body .emby-card .card-title,
html[data-comic] body .emby-card .node-summary,
html[data-comic] body .emby-card .watch-meter,
html[data-comic] body .emby-card .node-detail,
html[data-comic] body .emby-card .badge,
html[data-comic] body .emby-card .node-detail *{
  text-shadow:none
}
html[data-comic] body .emby-card .badge{box-shadow:none}
html[data-comic] body .emby-card .card-title-group *{-webkit-text-stroke:0 transparent}
html[data-comic] body .emby-card .card-header h2,
html[data-comic] body .emby-card .card-header h3{text-shadow:0 2px 0 rgba(20,17,15,.28),0 1px 0 #fff}

html[data-comic] body .emby-card,
html[data-comic] body .emby-card .card-title-group,
html[data-comic] body .emby-card .card-title-group *,
html[data-comic] body .emby-card .node-summary,
html[data-comic] body .emby-card .node-summary *,
html[data-comic] body .emby-card .watch-meter,
html[data-comic] body .emby-card .watch-meter *,
html[data-comic] body .emby-card .node-detail,
html[data-comic] body .emby-card .node-detail *,
html[data-comic] body .emby-card strong,
html[data-comic] body .emby-card small,
html[data-comic] body .emby-card span{color:var(--cmi-text)!important}
html[data-comic] body .emby-card .badge{background:#14110f!important;color:#fffdf5!important;border:2px solid #14110f!important}
/* 卡片被设成深色底/背景图时，文字统一转浅色，避免深底深字看不见 */
html[data-comic] body .emby-card[data-cmi-ink="light"] .card-title-group,
html[data-comic] body .emby-card[data-cmi-ink="light"] .card-title-group *,
html[data-comic] body .emby-card[data-cmi-ink="light"] .node-summary,
html[data-comic] body .emby-card[data-cmi-ink="light"] .node-summary *,
html[data-comic] body .emby-card[data-cmi-ink="light"] .watch-meter,
html[data-comic] body .emby-card[data-cmi-ink="light"] .watch-meter *,
html[data-comic] body .emby-card[data-cmi-ink="light"] .node-detail,
html[data-comic] body .emby-card[data-cmi-ink="light"] .node-detail *,
html[data-comic] body .emby-card[data-cmi-ink="light"] strong,
html[data-comic] body .emby-card[data-cmi-ink="light"] small,
html[data-comic] body .emby-card[data-cmi-ink="light"] span{color:#fffdf5!important;text-shadow:0 1px 2px rgba(0,0,0,.45)!important}
html[data-comic] body .emby-card[data-cmi-ink="light"] .badge{color:#fffdf5!important}
`;

const __COMIC_JS = `
(function(){
  var AV = ${JSON.stringify(__AVATAR)};

  /* 主题：站点在 <html> 或 <body> 上挂 .dark，两边同步一次，双主题都适配 */
  function syncTheme(){
    try{
      var dark = document.documentElement.classList.contains('dark') || document.body.classList.contains('dark');
      document.documentElement.classList.toggle('dark', dark);
      document.body.classList.toggle('dark', dark);
    }catch(e){}
  }
  syncTheme();
  document.addEventListener('DOMContentLoaded', syncTheme);

  /* TG 日报机器人：Chat 输入框放开成多目标 —— 多管理员 / 频道 / 超级群话题子板块
     上游保存接口只做 trim 不做格式校验，存进去的字符串原样落到 app_config，
     发送端（report-patch.js 覆盖的 sendTgGroup）按逗号拆开逐个发。 */
  function tgTargets(){
    try{
      var cards = document.querySelectorAll('.emby-card');
      for (var ci = 0; ci < cards.length; ci++) {
        if (String(cards[ci].textContent||'').indexOf('数据日报机器人') < 0) continue;
        var inp = cards[ci].querySelector('input[name="tgGroupChatId"]') || cards[ci].querySelector('input');
        if (!inp || inp.getAttribute('data-cmi-tg') === '1') return;
        inp.setAttribute('data-cmi-tg','1');
        if (inp.type !== 'text') inp.type = 'text';
        inp.placeholder = '8734586207,-1002233445566:12,@你的频道';
        inp.title = '多个目标用逗号/分号/空格/换行分隔；chat:threadId 发到超级群的话题子板块；@name 发到频道；也可以直接粘 https://t.me/c/4498498668/406 这种链接';
      }
    }catch(e){}
  }
  tgTargets();
  document.addEventListener('DOMContentLoaded', tgTargets);
  try{
    new MutationObserver(tgTargets).observe(document.body,{childList:true,subtree:true});
  }catch(e){}
  try{
    new MutationObserver(syncTheme).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
    new MutationObserver(syncTheme).observe(document.body,{attributes:true,attributeFilter:['class']});
  }catch(e){}

  /* 头像：顶栏 logo 与账户卡头部统一用同一个头像，加载失败就回退文字 */
  function avatar(){
    try{
      var logo = document.querySelector('.topbar-logo');
      if (!logo) return;
      if (logo.tagName === 'IMG') {
        // 顶栏 logo 本身就是一张 <img>（上游的 MAKKA_EMBY.JPG），直接换 src
        if (logo.getAttribute('src') !== AV) {
          logo.setAttribute('data-cmi-orig', logo.getAttribute('data-cmi-orig') || logo.getAttribute('src') || '');
          logo.setAttribute('referrerpolicy', 'no-referrer');
          logo.setAttribute('onerror', 'this.onerror=null;this.src=this.getAttribute("data-cmi-orig")||""');
          logo.src = AV;
        }
        return;
      }
      if (!logo.querySelector('img')) {
        logo.style.cssText += ';overflow:hidden;display:grid;place-items:center;padding:0';
        logo.innerHTML = '<img src="' + AV + '" alt="" referrerpolicy="no-referrer" style="width:100%;height:100%;object-fit:cover;display:block">';
      }
    }catch(e){}
  }

  /* 每一格编号；只在可见卡上编，宽内容整行 */
  function number(){
    try{
      var vn = document.getElementById('view-nodes');
      if (!vn) return;
      var n = 0;
      [].forEach.call(vn.children, function(el){
        if (!el.classList || !el.classList.contains('card')) return;
        if (el.offsetParent === null) return;
        n++;
        var wide = el.id === 'deploy-card' || (el.id !== 'cmiGeoCard' && el.id !== 'cmiStatsCard'
          && !!el.querySelector('#list-grid, .node-grid, .table-wrapper'));
        el.classList.toggle('cmi-wide', wide);
        el.classList.toggle('cmi-narrow', !wide);
        var old = el.querySelector(':scope > .cmi-num');
        if (old) { old.textContent = '第 ' + n + ' 格'; return; }
        var s = document.createElement('span');
        s.className = 'cmi-num';
        s.textContent = '第 ' + n + ' 格';
        el.insertBefore(s, el.firstChild);
      });
    }catch(e){}
  }
  number();
  [500, 1500, 3000].forEach(function(t){ setTimeout(number, t); });
  window.addEventListener('load', number);
  document.addEventListener('click', function(){ setTimeout(number, 340); }, true);

  /* 统计胶囊：title 里写清口径 */
  var TIPS = {
    '5xx': 'CF \\u8fb9\\u7f18\\u8fd4\\u56de 5xx \\u7684\\u6b21\\u6570\\uff1a\\u542b Worker \\u629b\\u5f02\\u5e38\\u3001\\u6e90\\u7ad9 5xx\\u3001\\u8d85\\u65f6\\u3002\\u4e0d\\u7b49\\u4e8e\\u89c2\\u770b\\u5931\\u8d25\\uff0c\\u591a\\u4e3a\\u56fe\\u7247/\\u5206\\u7247\\u88ab\\u4e0a\\u6e38\\u62d2\\u7edd',
    '\\u62e6\\u622a': 'CF WAF \\u62e6\\u622a\\u7684\\u8bf7\\u6c42\\u6570',
    '\\u7f13\\u5b58\\u547d\\u4e2d': '\\u8bf7\\u6c42\\u547d\\u4e2d CF \\u8fb9\\u7f18\\u7f13\\u5b58\\u7684\\u5360\\u6bd4',
    '\\u5e26\\u5bbd': 'CF \\u7edf\\u8ba1\\u7684\\u51fa\\u7ad9\\u5e26\\u5bbd\\uff08\\u53bb\\u91cd\\u540e\\uff09'
  };
  function tips(){
    try{
      [].forEach.call(document.querySelectorAll('.stat-pill'), function(p){
        var t = p.textContent || '';
        for (var k in TIPS){ if (t.indexOf(k) >= 0 && !p.title) p.title = TIPS[k]; }
      });
    }catch(e){}
  }

  /* 地图格 + 统计格 */
  function geoCard(){
    try{
      var vn = document.getElementById('view-nodes');
      var modes = vn && vn.querySelector('.mode-cards-card');
      var btn = document.getElementById('geoMode3dBtn');
      if (!vn || !modes || !btn) return;
      var box = btn.closest('div[style*="border"]');
      if (!box) return;

      var card = document.getElementById('cmiGeoCard');
      if (!card) {
        card = document.createElement('section');
        card.className = 'card';
        card.id = 'cmiGeoCard';
        card.innerHTML = '<div class="card-header"><h2>\\u8bbf\\u95ee\\u8005\\u5206\\u5e03</h2>'
          + '<div class="card-sub">\\u8fd1 7 \\u5929 \\u00b7 \\u62d6\\u52a8\\u65cb\\u8f6c\\uff0c\\u60ac\\u505c\\u770b\\u8be6\\u60c5</div></div>'
          + '<div id="cmiGeoBody"></div>';
        modes.parentNode.insertBefore(card, modes.nextSibling);
      }
      var body = document.getElementById('cmiGeoBody');
      if (!body) return;

      var stats = document.getElementById('cmiStatsCard');
      if (!stats) {
        stats = document.createElement('section');
        stats.className = 'card';
        stats.id = 'cmiStatsCard';
        stats.innerHTML = '<div class="card-header"><h2>\\u6d41\\u91cf\\u4e0e\\u8bf7\\u6c42</h2>'
          + '<div class="card-sub">CF \\u8fb9\\u7f18\\u7edf\\u8ba1 \\u00b7 \\u6700\\u8fd1 30 \\u5929</div></div>'
          + '<div id="cmiStatsBody"></div><p class="cmi-stats-tip">'
          + '\\u53bf\\u505c\\u5728\\u5c0f\\u65f6\\u7ea7\\u5f52\\u6863\\uff0c\\u5f53\\u5929\\u6570\\u5b57\\u4f1a\\u968f\\u7740\\u8bbf\\u95ee\\u589e\\u957f\\uff1b'
          + '5xx \\u662f\\u8fb9\\u7f18/\\u6e90\\u7ad9\\u9519\\u8bef\\u6b21\\u6570\\uff0c\\u4e0d\\u7b49\\u4e8e\\u64ad\\u653e\\u5931\\u8d25\\u3002</p>';
        modes.parentNode.insertBefore(stats, card);
      }
      var sbody = document.getElementById('cmiStatsBody');
      if (!sbody) return;

      if (box.parentNode !== body) {
        body.appendChild(box);
        var summary = document.getElementById('geoSummary');
        if (summary && summary.parentNode === body) body.appendChild(summary);
        var mask = document.getElementById('dashboardModal');
        var mb = mask && mask.querySelector('.modal-box');
        var pills = mb ? mb.querySelectorAll('.stat-pills') : [];
        for (var i = 0; i < pills.length; i++) sbody.appendChild(pills[i]);
        if (mb && !mb.querySelector('.cmi-geo-note')) {
          var note = document.createElement('div');
          note.className = 'cmi-geo-note';
          note.textContent = '\\u5730\\u56fe\\u4e0e\\u6d41\\u91cf\\u5361\\u7247\\u5df2\\u56fa\\u5b9a\\u5230\\u9762\\u677f\\u9996\\u9875\\uff0c\\u8fd9\\u91cc\\u53ea\\u770b\\u660e\\u7ec6\\u3002';
          mb.insertBefore(note, mb.children[1] || null);
        }
        window.dispatchEvent(new Event('resize'));
        setTimeout(function(){ window.dispatchEvent(new Event('resize')); }, 500);
        var bootGeo = function(){
          if (typeof window.loadVisitorGeo !== 'function' || typeof window.geoDraw !== 'function') return;
          try {
            Promise.resolve(window.loadVisitorGeo()).then(function(){
              try { window.geoDraw(); window.dispatchEvent(new Event('resize')); } catch (e) {}
            }, function(){});
          } catch (e) {}
        };
        bootGeo(); setTimeout(bootGeo, 1000); setTimeout(bootGeo, 2600); setTimeout(bootGeo, 5000);
      }
      tips();
    }catch(e){}
  }

  /* 账户设置并进设置页 */
  function mergeAccount(){
    if (mergeAccount.suspend) return;
    try{
      var set = document.getElementById('view-settings');
      var mask = document.getElementById('accountModal');
      if (!set || !mask) return;
      var mb = mask.querySelector('.modal-box');
      if (!mb) return;
      var card = document.getElementById('cmiAccountCard');
      if (!card) {
        card = document.createElement('section');
        card.className = 'card';
        card.id = 'cmiAccountCard';
        card.innerHTML = '<div class="card-header"><h2>\\u8d26\\u6237\\u4e0e\\u5934\\u50cf</h2>'
          + '<div class="card-sub">\\u5bc6\\u7801\\u3001\\u5934\\u50cf\\u3001\\u901a\\u77e5\\u4e0e\\u5b50\\u8d26\\u53f7\\u90fd\\u5728\\u8fd9\\u4e00\\u9875</div></div>'
          + '<div id="cmiAccountBody"></div>';
        var firstCard = set.querySelector('.card');
        if (firstCard) set.insertBefore(card, firstCard); else set.appendChild(card);
      }
      var body = card.querySelector('#cmiAccountBody');
      ['accountAdminPanel', 'accountUserPanel', 'accountSubPanel'].forEach(function(id){
        var p = document.getElementById(id);
        if (p && body && p.parentNode !== body) body.appendChild(p);
      });
      var head = mb.querySelector('.modal-head');
      if (head) {
        while (mb.lastChild && mb.lastChild !== head) mb.removeChild(mb.lastChild);
        if (!mb.querySelector('.cmi-acc-tip')) {
          var tip = document.createElement('div');
          tip.className = 'cmi-acc-tip';
          tip.style.cssText = 'padding:16px 4px;font-size:13.5px;line-height:1.7';
          tip.textContent = '\\u8d26\\u6237\\u4e0e\\u5934\\u50cf\\u5df2\\u5e76\\u8fdb\\u300c\\u8bbe\\u7f6e\\u300d\\u9875\\uff0c\\u4e0d\\u7528\\u518d\\u5355\\u72ec\\u5f00\\u8fd9\\u4e2a\\u5f39\\u7a97\\u3002';
          mb.appendChild(tip);
        }
      }
      var logo = document.querySelector('.topbar-logo');
      if (logo && logo.getAttribute('onclick') !== "switchDsView('settings')") {
        logo.setAttribute('onclick', "switchDsView('settings')");
      }
    }catch(e){}
  }

  /* Emby 节点卡：底色 / 背景图设置（存本机 localStorage），并让卡片按内容完整展开 */
  /* 轻提示：贴纸风格，冒一下自己消失 */
  function cmiToast(msg){
    try{
      var t = document.getElementById('cmiToast');
      if (!t){ t = document.createElement('div'); t.id = 'cmiToast'; document.body.appendChild(t); }
      t.textContent = msg;
      t.classList.add('on');
      clearTimeout(cmiToast._t);
      cmiToast._t = setTimeout(function(){ t.classList.remove('on'); }, 1700);
    }catch(e){}
  }

  /* 每张 Emby 卡片各自的底色/背景图：localStorage 里存 cmi.card.<prefix> */
  function cardKey(pre){ return 'cmi.card.' + (pre || ''); }
  function cardStyleOf(pre){
    var raw = localStorage.getItem(cardKey(pre));
    if (!raw) return null;
    try{ var o = JSON.parse(raw); return (o && (o.c || o.i)) ? o : null; }catch(e){ return null; }
  }
  /* 判断一个 #rrggbb / #rgb 颜色是否偏深（亮度 < 150 视为深色底） */
  function isDarkBg(hex){
    try{
      var h = String(hex || '').trim().replace(/^#/, '');
      if (h.length === 3) h = h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
      if (h.length !== 6) return false;
      var r = parseInt(h.slice(0,2),16), g = parseInt(h.slice(2,4),16), b = parseInt(h.slice(4,6),16);
      return (0.299*r + 0.587*g + 0.114*b) < 150;
    }catch(e){ return false; }
  }
  function paintCards(){
    try{
      document.querySelectorAll('.emby-card').forEach(function(card){
        var pre = (card.getAttribute('data-prefix') || ((card.querySelector('.card-prefix') || {}).textContent || '')).trim().replace(/^[/]+|[/]+$/g, '');
        var o = cardStyleOf(pre);
        var st = card.style;
        if (o){
          st.setProperty('background-color', o.c || 'transparent', 'important');
          st.setProperty('background-image', o.i ? 'linear-gradient(rgba(12,10,9,.30),rgba(12,10,9,.14)), url("' + String(o.i).replace(/"/g, '%22') + '")' : 'none', 'important');
          st.setProperty('background-size', 'cover', 'important');
          st.setProperty('background-position', 'center', 'important');
          /* 底色/背景图深浅决定卡片文字用浅色还是深色，避免白底白字 */
          var dark = o.i ? true : isDarkBg(o.c || '');
          if (dark) card.setAttribute('data-cmi-ink', 'light'); else card.removeAttribute('data-cmi-ink');
        }else{
          st.removeProperty('background-color');
          st.removeProperty('background-image');
          st.removeProperty('background-size');
          st.removeProperty('background-position');
          card.removeAttribute('data-cmi-ink');
        }
      });
    }catch(e){}
  }
  function lookPrefix(){
    var p = (document.getElementById('prefix') || {}).value || '';
    p = p.trim().replace(/^[/]+|[/]+$/g, '');
    if (!p){
      var old = (document.getElementById('oldPrefix') || {}).value || '';
      p = old.trim().replace(/^[/]+|[/]+$/g, '');
    }
    return p;
  }

  /* 「添加 / 编辑节点」抽屉里的「卡片外观」一块 */
  function cardLook(){
    try{
      var zone = document.querySelector('#nodeModal .node-drawer-scroll');
      if (!zone) return;
      var box = document.getElementById('cmiLookSec');
      if (!box){
        box = document.createElement('div');
        box.id = 'cmiLookSec';
        box.className = 'cmi-look';
        box.innerHTML = '<h3 class="node-drawer-section-title">卡片外观</h3>'
          + '<p>只影响这台浏览器里这张卡片，按短路径后缀保存；留空即默认纸底。</p>'
          + '<div class="cmi-look-row" id="cmiLookSw"></div>'
          + '<div class="cmi-look-row"><span class="cmi-lab">底色</span>'
          + '<input type="color" id="cmiLookColor" value="#ffffff">'
          + '<span class="cmi-lab">背景图</span>'
          + '<input type="text" id="cmiLookImg" placeholder="https://… 留空=纯色"></div>'
          + '<div class="cmi-look-row"><button type="button" id="cmiLookApply">应用</button>'
          + '<button type="button" id="cmiLookClear" class="btn-ghost">清除</button>'
          + '<span id="cmiLookHint" class="cmi-lab" style="font-weight:500"></span></div>';
        zone.appendChild(box);
        var sw = box.querySelector('#cmiLookSw');
        [['#ffffff','纸白'],['#fff3cd','奶黄'],['#ece5d3','米灰'],['#e6f0ff','雾蓝'],['#efe6ff','淡紫'],['#e9f7ef','薄荷']].forEach(function(p){
          var b = document.createElement('button');
          b.type = 'button'; b.className = 'cmi-sw'; b.title = p[1]; b.style.background = p[0];
          b.onclick = function(){ box.querySelector('#cmiLookColor').value = p[0]; };
          sw.appendChild(b);
        });
        box.querySelector('#cmiLookApply').onclick = function(){
          var pre = lookPrefix();
          if (!pre){ cmiToast('先填短路径后缀，再点应用'); return; }
          localStorage.setItem(cardKey(pre), JSON.stringify({ c: box.querySelector('#cmiLookColor').value, i: box.querySelector('#cmiLookImg').value.trim() }));
          paintCards();
          cmiToast('已保存 /' + pre + ' 的卡片外观');
        };
        box.querySelector('#cmiLookClear').onclick = function(){
          var pre = lookPrefix();
          if (!pre){ cmiToast('先填短路径后缀'); return; }
          localStorage.removeItem(cardKey(pre));
          box.querySelector('#cmiLookColor').value = '#ffffff';
          box.querySelector('#cmiLookImg').value = '';
          paintCards();
          cmiToast('已清除，恢复默认底色');
        };
      }
      var hint = box.querySelector('#cmiLookHint');
      var dlg = document.getElementById('nodeModal');
      if (dlg && dlg.open && hint){
        var pre = lookPrefix();
        var o = pre ? cardStyleOf(pre) : null;
        hint.textContent = pre ? ('当前：' + (o ? '已有自定义' : '默认')) : '（填了后缀后生效）';
        var col = box.querySelector('#cmiLookColor'), img = box.querySelector('#cmiLookImg');
        if (o && document.activeElement !== img) img.value = o.i || '';
        if (o && o.c && document.activeElement !== col) col.value = o.c;
      }
    }catch(e){}
  }

  function embyStyle(){
    paintCards();
    cardLook();
  }

  /* 「数据统计」按钮：内容已经搬进首屏，按钮只留一个入口意义，直接收起来 */
  function hideDashBtn(){
    try{
      var b = document.querySelector('.topbar .tb-icon-btn[onclick="openDashboard()"]');
      if (b && b.style.display !== 'none') { b.style.display = 'none'; }
    }catch(e){}
  }

  /* ---------- 第 6–13 格：原「数据统计」弹窗拆成八张卡 ---------- */
  var __DATA_CARDS = [
    { id:'cmiDataCard',   num:'第 6 格',  title:'CF 额度与来源',   sub:'免费额度 · 播放来源地区',   span:'left'  },
    { id:'cmiStatusCard', num:'第 7 格',  title:'请求状态与分时',   sub:'状态码占比 · 24 小时曲线',  span:'right' },
    { id:'cmiTrendCard',  num:'第 8 格',  title:'播放趋势',       sub:'过去 7 天并发',           span:'left'  },
    { id:'cmiTop5Card',   num:'第 9 格',  title:'节点排行',       sub:'播放次数 TOP5',           span:'right' },
    { id:'cmiHeatCard',   num:'第 10 格', title:'播放热力图',     sub:'7 天 × 24 小时',          span:'left'  },
    { id:'cmiPieCard',    num:'第 11 格', title:'来源占比',       sub:'请求来源分布',            span:'right' },
    { id:'cmiPlayerCard', num:'第 12 格', title:'客户端统计',     sub:'播放器分布',              span:'full'  },
    { id:'cmiLogCard',    num:'第 13 格', title:'访问日志',       sub:'最近请求记录',            span:'full'  }
  ];
  /* 选择器 → 目标格；mode=panel 表示把整块 .chart-panel（含标题）搬过去 */
  var __SLOTS = [
    ['#cfQuotaCard',          'cmiDataCard',   'self' ],
    ['#cfCountryList',        'cmiDataCard',   'self' ],
    ['#cfStatusChart',        'cmiStatusCard', 'panel'],
    ['#cfHourChart',          'cmiStatusCard', 'panel'],
    ['#trendChart',           'cmiTrendCard',  'panel'],
    ['#locationChart',        'cmiPieCard',    'panel'],
    ['#heatmapContainer',     'cmiHeatCard',   'self' ],
    /* 第 9 格节点排行不再搬上游 #top5-simple-container（首页无此容器、数据靠抓回弹窗 DOM，
       搬过来必空），改由 renderTop5() 自渲染，见下方函数 */
    ['#player-stats-container','cmiPlayerCard','self' ]
  ];
  function dataCards(){
    if (dataCards.settled) return;
    try{
      var view = document.getElementById('view-nodes');
      var modal = document.getElementById('dashboardModal');
      if (!view || !modal) return;
      var box = modal.querySelector('.modal-box');
      if (!box) return;

      /* 弹窗里残留的「访问者分布」标题与说明已由第 4 格承担，删掉避免重复 */
      var stale = box.querySelectorAll('.cmi-geo-note, h3');
      for (var s=0;s<stale.length;s++){
        var el = stale[s];
        if (el.classList.contains('cmi-geo-note') || /访问者分布|地图与流量卡片/.test(el.textContent)) {
          if (el.parentNode) el.parentNode.removeChild(el);
        }
      }

      var made = false;
      for (var c=0;c<__DATA_CARDS.length;c++){
        var cfg = __DATA_CARDS[c];
        if (document.getElementById(cfg.id)) continue;
        var card = document.createElement('section');
        card.className = 'card' + (cfg.span === 'full' ? ' cmi-wide' : '');
        card.id = cfg.id;
        card.setAttribute('data-cmi-span', cfg.span);
        card.innerHTML = '<span class="cmi-num">' + cfg.num + '</span>'
          + '<h2 style="margin:0 0 2px">' + cfg.title
          + ' <span style="font-size:11.5px;font-weight:600;color:var(--cmi-sub)">' + cfg.sub + '</span></h2>'
          + '<div class="cmi-data-body" id="' + cfg.id + 'Body" style="margin-top:10px"></div>';
        view.appendChild(card); made = true;
      }

      /* 按选择器把图表块搬进对应的格（幂等：已经在目标里就跳过） */
      var move = function(sel, destId, mode){
        var el = document.querySelector(sel);
        if (!el) return false;
        var node = el;
        if (mode === 'panel') {
          var p = el.parentElement && el.parentElement.closest ? el.parentElement.closest('.chart-panel') : null;
          if (!p) { var q = el.closest('.chart-panel'); if (q) p = q; }
          if (p) node = p;
        }
        var dest = document.getElementById(destId);
        if (!dest || node.parentNode === dest || dest.contains(node)) return false;
        dest.appendChild(node);
        return true;
      };
      for (var k=0;k<__SLOTS.length;k++){
        if (move(__SLOTS[k][0], __SLOTS[k][1] + 'Body', __SLOTS[k][2])) made = true;
      }
      /* 第 9 格节点排行：不搬上游容器，自渲染 */
      try { renderTop5(); } catch(e){}

      /* 剩下散在弹窗里的标题与表格：热力图标题跟热力图走，其余（日志标题 + 表格）进第 13 格 */
      var rest = [].slice.call(box.children);
      for (var i=0;i<rest.length;i++){
        var n = rest[i];
        if (n.classList && n.classList.contains('modal-head')) continue;
        if (n.parentNode !== box) continue;
        var txt = (n.textContent || '').trim();
        if (n.tagName === 'H3' && /播放热力图/.test(txt)) {
          var th = document.getElementById('cmiHeatCardBody');
          if (th && n.parentNode === box) { th.appendChild(n); made = true; }
          continue;
        }
        /* 表格 / 日志标题 → 第 13 格 */
        if (n.tagName === 'H3' || (n.classList && n.classList.contains('table-wrapper')) || n.querySelector('.table-wrapper')) {
          var tl = document.getElementById('cmiLogCardBody');
          if (tl && n.parentNode === box) { tl.appendChild(n); made = true; }
          continue;
        }
        /* 剩下的空壳（内容已经被搬走的包裹层，例如「今日 Top 来源地区」外层）直接丢掉 */
        if (!n.querySelector('canvas') && !n.querySelector('table') && txt.length < 40) {
          if (n.parentNode === box) box.removeChild(n);
          continue;
        }
        var t2 = document.getElementById('cmiLogCardBody');
        if (t2 && n.parentNode === box) { t2.appendChild(n); made = true; }
      }

      /* 图表被搬过 DOM 后 Chart.js 的画布会停在旧尺寸/旧帧上（后台标签下 rAF 不跑，读出来是全透明的空画布），补一次同步 draw */
      if (made && window.Chart && window.Chart.getChart) {
        var cvs = document.querySelectorAll('#view-nodes canvas');
        for (var v=0;v<cvs.length;v++){
          try {
            var inst = window.Chart.getChart(cvs[v]);
            if (inst) inst.draw();
          } catch(e){}
        }
      }

      if (made) { try { window.closeDashboard && window.closeDashboard(); } catch(e){} modal.style.display = 'none'; }
      else if (__DATA_CARDS.every(function(c){ return document.getElementById(c.id); })) dataCards.settled = true;
    }catch(e){}
  }

  function bootDash(){
    if (bootDash.done) return;
    bootDash.done = true;
    /* openDashboard 里才有图表/热力图/日志的拉取与绘制；先让它跑，再立刻收起来，随后把内容搬进首页 */
    try { window.openDashboard && window.openDashboard(); } catch(e){}
    try { window.closeDashboard && window.closeDashboard(); } catch(e){}
    [300, 900, 1800, 3200, 5200].forEach(function(ms){ setTimeout(dataCards, ms); });
  }

  /* ---------- 第 9 格「节点排行」自渲染 ----------
     上游 #top5-simple-container 只在「数据统计」弹窗里动态建，内容是：抓页面 .route-item 卡片的
     今日流量（parseTrafficToBytes 排序 TOP5）。首页这两个东西都没有 → 一直显示「主页暂无节点卡片」。
     这里改走服务端 /api/top5-plays（按 play_hits 聚合今日播放量），不依赖上游那张卡。 */
  function renderTop5(){
    try{
      var body = document.getElementById('cmiTop5CardBody');
      if (!body) return;
      if (renderTop5.busy) return;
      renderTop5.busy = true;
      var finish = function(html){ body.innerHTML = html; renderTop5.busy = false; };
      var paint = function(d, range){
        var items = (d && d.top || []).filter(function(x){ return x && Number(x.plays) > 0; })
                     .sort(function(a,b){ return b.plays - a.plays; }).slice(0, 5);
        if (!items.length) {
          if (range === 'today') { return loadRange('7d'); }
          finish('<p style="margin:6px 0 0;font-size:13px;color:var(--cmi-sub)">暂无节点播放记录</p>'); return;
        }
        var max = items[0].plays || 1;
        var tip = range === '7d' ? '近 7 天累计' : '今日';
        var html = '<div style="display:flex;flex-direction:column;gap:9px;margin-top:4px">'
          + '<div style="font-size:11px;color:var(--cmi-sub);font-weight:600;margin-bottom:-2px">' + tip + '播放次数</div>';
        items.forEach(function(x, i){
          var pct = Math.max(6, Math.round((Number(x.plays) / max) * 100));
          var rankColor = i === 0 ? '#ff3b30' : (i === 1 ? '#ff9500' : (i === 2 ? '#ffcc00' : 'var(--cmi-sub)'));
          var name = x.remark || x.prefix || '未命名';
          html += '<div>'
            + '<div style="display:flex;justify-content:space-between;align-items:baseline;font-size:12.5px;font-weight:700;color:var(--cmi-ink);margin-bottom:3px">'
            + '<span><b style="color:' + rankColor + '">#' + (i + 1) + '</b> ' + name + ' <span style="color:var(--cmi-sub);font-weight:600">/' + (x.prefix || '') + '</span></span>'
            + '<span style="color:var(--cmi-sub);font-weight:600">' + x.plays + ' 次</span></div>'
            + '<div style="height:8px;border:1.5px solid var(--cmi-line);border-radius:4px;background:var(--cmi-soft);overflow:hidden">'
            + '<div style="height:100%;width:' + pct + '%;background:var(--cmi-accent,#7c5cff)"></div></div>'
            + '</div>';
        });
        finish(html + '</div>');
      };
      var loadRange = function(range){
        fetch('/api/top5-plays?range=' + range).then(function(r){ return r.json(); }).then(function(d){
          if (!d || !d.success) { finish('<p style="margin:6px 0 0;font-size:13px;color:var(--cmi-sub)">' + ((d && d.error) || '数据加载失败') + '</p>'); return; }
          paint(d, range);
        }).catch(function(){ finish('<p style="margin:6px 0 0;font-size:13px;color:var(--cmi-sub)">数据加载失败</p>'); });
      };
      loadRange('today');
    }catch(e){ renderTop5.busy = false; }
  }


  /* 设置页里的「日报机器人」入口（顶栏那个纸飞机图标太隐蔽） */
  function tgCard(){
    try{
      var view = document.getElementById('view-settings');
      if (!view) return;
      var sec = document.getElementById('cmiTgCard');
      if (!sec){
        sec = document.createElement('section');
        sec.className = 'card'; sec.id = 'cmiTgCard';
        sec.innerHTML = '<h2 style="margin:0 0 6px">数据日报机器人'
          + '<span style="font-size:11.5px;font-weight:600;color:var(--cmi-sub)">Telegram · 每天定时推送</span></h2>'
          + '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:6px">'
          + '<label class="cmi-lab" style="display:flex;align-items:center;gap:8px;font-size:13px">'
          + '<input type="checkbox" id="cmiTgOn" class="ip-checkbox"> 启用日报</label>'
          + '<label class="cmi-lab" style="display:flex;align-items:center;gap:8px;font-size:13px">发送时间'
          + '<select id="cmiTgHour" style="flex:1"></select></label>'
          + '<input type="text" id="cmiTgChat" placeholder="Chat ID（私聊 8734586207 / 群 -100…）">'
          + '<input type="password" id="cmiTgToken" placeholder="Bot Token（留空不修改）">'
          + '</div>'
          + '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px">'
          + '<button type="button" id="cmiTgSave">保存日报设置</button>'
          + '<button type="button" id="cmiTgSend">立即发送日报</button>'
          + '<button type="button" id="cmiTgTest">发送测试消息</button></div>'
          + '<div id="cmiTgState" style="font-size:12.5px;line-height:1.8;margin-top:8px;color:var(--cmi-sub)">读取中…</div>';
        var first = view.querySelector('.card');
        if (first && first.parentNode) first.parentNode.insertBefore(sec, first); else view.appendChild(sec);
        var hourSel = document.getElementById('cmiTgHour');
        for (var i = 0; i < 24; i++){ var o = document.createElement('option'); o.value = String(i); o.textContent = (i < 10 ? '0' + i : i) + ':00'; hourSel.appendChild(o); }
        document.getElementById('cmiTgSave').onclick = function(){
          var body = { notify: {
            tgGroupEnabled: document.getElementById('cmiTgOn').checked,
            tgGroupChatId: document.getElementById('cmiTgChat').value.trim(),
            tgGroupHour: parseInt(document.getElementById('cmiTgHour').value, 10),
            tgGroupBotToken: document.getElementById('cmiTgToken').value.trim() || '********'
          } };
          cmiToast('正在保存…');
          fetch('/api/account', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
            .then(function(r){ return r.json(); })
            .then(function(d){
              if (d && d.success){ cmiToast('日报设置已保存 ✓'); tgCard.loaded = false; tgCard(); }
              else cmiToast('保存失败：' + ((d && d.error) || '未知'));
            }).catch(function(e){ cmiToast('保存失败：' + e.message); });
        };
        document.getElementById('cmiTgSend').onclick = function(){
          cmiToast('正在发送…');
          fetch('/api/tg-group-send-report', { method: 'POST' }).then(function(r){ return r.json(); }).then(function(d){
            cmiToast(d && d.success ? '日报已发送 ✓' : ('发送失败：' + ((d && d.error) || '未知')));
          }).catch(function(e){ cmiToast('发送失败：' + e.message); });
        };
        document.getElementById('cmiTgTest').onclick = function(){
          cmiToast('正在发送测试…');
          fetch('/api/tg-group-test', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }).then(function(r){ return r.json(); }).then(function(d){
            cmiToast(d && d.success ? '测试消息已送达 ✓' : ('测试失败：' + ((d && d.error) || '未知')));
          }).catch(function(e){ cmiToast('测试失败：' + e.message); });
        };
      }
      if (!tgCard.loaded){
        fetch('/api/account/notify').then(function(r){ return r.json(); }).then(function(d){
          if (!d || !d.success) return;
          tgCard.loaded = true;
          var on = d.tgGroupEnabled !== false;
          tgCard.hour = d.tgGroupHour || 20;
          document.getElementById('cmiTgOn').checked = on;
          document.getElementById('cmiTgHour').value = String(tgCard.hour);
          document.getElementById('cmiTgChat').value = d.tgGroupChatId || '';
          document.getElementById('cmiTgState').textContent = (on ? '● 已启用' : '○ 未启用') + '　每天 ' + (tgCard.hour < 10 ? '0' : '') + tgCard.hour + ':00（北京时间）　Chat：' + (d.tgGroupChatId || '未填') + '　Bot：' + (d.tgGroupBotToken ? '已配置' : '未配置');
        }).catch(function(){});
      }
    }catch(e){}
  }

  function layout(){
    if (layout.running) return;
    layout.running = true; layout.selfWrite = true;
    try { avatar(); syncTheme(); hideDashBtn(); geoCard(); mergeAccount(); tgCard(); embyStyle(); bootDash(); dataCards(); renderTop5(); number(); tips(); stats(); }
    catch (e) {}
    finally { layout.running = false; setTimeout(function(){ layout.selfWrite = false; }, 80); }
  }

  /* 统计胶囊在首页常驻，原来只有打开「数据统计」弹窗才会拉数据，这里自己拉一遍 */
  function stats(){
    try{
      if (!document.getElementById('cmiStatsCard')) return;
      var t = document.getElementById('trafficToday');
      stats.tries = stats.tries || 0;
      /* 上游算带宽时偶发异常会写成「请求异常」，这里用 /api/analytics 的值纠正回来（最多试 6 次） */
      if (t && stats.tries < 6 && (!stats.done || /请求异常|拉取失败|加载中|拉取中/.test(t.textContent))) {
        if (!stats.busy && (!stats.at || Date.now() - stats.at > 1200)) {
          stats.busy = true; stats.at = Date.now(); stats.tries++;
          fetch('/api/analytics').then(function(r){ return r.json(); }).then(function(d){
            stats.busy = false;
            if (!d || !d.success) return;
            var set = function(id, v){ var el = document.getElementById(id); if (el && v != null) el.textContent = v; };
            set('trafficToday', d.trafficToday); set('traffic7d', d.traffic7d); set('traffic30d', d.traffic30d);
            stats.done = true;
          }).catch(function(){ stats.busy = false; });
        }
      }
      var cf = document.getElementById('cfToday');
      if (cf && !stats.cfCalled && /加载中|拉取中|拉取失败/.test(cf.textContent)) {
        stats.cfCalled = true;
        if (typeof window.loadCfUsage === 'function') try { window.loadCfUsage(); } catch (e) {}
        if (typeof window.loadBandwidth === 'function') try { window.loadBandwidth(); } catch (e) {}
        setTimeout(function(){
          var c2 = document.getElementById('cfToday');
          if (c2 && /加载中|拉取中|拉取失败/.test(c2.textContent) && typeof window.loadCfUsage === 'function') {
            try { window.loadCfUsage(); } catch (e) {}
          }
        }, 3200);
      }
    }catch(e){}
  }
  layout();
  [400, 1000, 2000, 3200, 5000].forEach(function(t){ setTimeout(layout, t); });
  window.addEventListener('load', layout);
  try{
    var mo = new MutationObserver(function(){ if (layout.selfWrite) return; setTimeout(layout, 140); });
    ['view-nodes', 'view-settings'].forEach(function(id){
      var el = document.getElementById(id);
      if (el) mo.observe(el, { childList: true, subtree: true });
    });
  }catch(e){}

  /* 媒体库默认展开 */
  function expand(){
    try{
      var g = document.getElementById('list-grid');
      if (!g) return;
      if (g.style.display === 'none' && g.children.length) {
        if (typeof window.toggleNodesCollapse === 'function') window.toggleNodesCollapse();
        else { g.style.display = 'grid'; }
      }
      setTimeout(paintCards, 60);
    }catch(e){}
  }
  [400, 1200, 2400, 4200].forEach(function(t){ setTimeout(expand, t); });
  setTimeout(function(){
    var g = document.getElementById('list-grid');
    if (!g || typeof MutationObserver === 'undefined') return;
    var done = false;
    var mo = new MutationObserver(function(){
      if (done) return;
      if (g.children.length && g.style.display === 'none') { expand(); done = true; mo.disconnect(); }
    });
    mo.observe(g, { childList: true });
  }, 600);
})();
`;

const __inject = (html, css, js, id) => {
  const payload = (css ? '<style id="' + id + '-css">' + css + '</style>' : '') + (js ? '<script id="' + id + '-js">' + js + '</script>' : '');
  if (html.indexOf('</body>') >= 0) return html.replace('</body>', payload + '</body>');
  if (html.indexOf('</html>') >= 0) return html.replace('</html>', payload + '</html>');
  return html + payload;
};

const __origHtmlResponse = htmlResponse;
htmlResponse = async function (request, base, tag, lg) {
  try {
    if (request && request.url) {
      const __u = new URL(request.url);
      /* 服务端接口：首页第 9 格「节点排行」用的今日播放 TOP5（按 play_hits 聚合，含备注） */
      if (__u.pathname === '/api/top5-plays') {
        if (!base || !base.DB) return Response.json({ success: false, error: '未绑定 D1' });
        var __range = __u.searchParams.get('range') || 'today';
        var __where = __range === '7d'
          ? "p.day >= date('now','-6 days') AND p.day <= date('now','+8 hours')"
          : "p.day = date('now','+8 hours')";
        try {
          const rows = await base.DB.prepare(
            "SELECT r.prefix AS prefix, r.remark AS remark, IFNULL(SUM(p.cnt),0) AS plays " +
            "FROM routes r LEFT JOIN play_hits p ON r.prefix=p.prefix AND " + __where + " " +
            "GROUP BY r.prefix ORDER BY plays DESC LIMIT 5"
          ).all();
          const list = ((rows && rows.results) || []).filter(r => Number(r.plays) > 0);
          return Response.json({ success: true, range: __range, top: list });
        } catch (e) {
          return Response.json({ success: false, error: String(e && e.message || e) });
        }
      }
    }
    if (typeof base === 'string') {
      if (tag === 'panel' && base.indexOf('data-comic') < 0) {
        base = __inject(base.replace('<html', '<html data-comic="1"'), __COMIC_CSS, __COMIC_JS, 'comic');
      } else if (tag === 'landing' && base.indexOf('embyLogin') < 0) {
        base = __inject(base, '', __LOGIN_JS, 'emby');
      }
    }
  } catch (e) { /* 注入失败就原样返回 */ }
  return __origHtmlResponse(request, base, tag, lg);
};
