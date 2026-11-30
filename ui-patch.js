/* ==========================================================================
   ProxyHub UI 补丁（追加在混淆版 worker.js 末尾，日报补丁之后）
   --------------------------------------------------------------------------
   入口：htmlResponse(request, base, tag, lg) 是模块顶层的函数声明，返回整页 HTML。
        这里保存原函数、用同名赋值替换：按 tag 给页面塞 <style> / <script>。
        tag = 'landing'（未登录的落地页，也是登录入口）
        tag = 'panel'  （登录后的后台面板）
   三件事：
     1) landing  → 换一个「灰色轨迹 / IORI NAV」风格的登录页（覆盖层，不动原分镜页）
     2) panel    → 四格漫画风格（纸底网点、墨线描边、错位硬阴影、编号格子）
     3) panel    → 已反代的媒体库默认展开
   ========================================================================== */

const __AVATAR = 'https://img.ixxxi.cc.cd/file/tg/1795874047458_IMG_20260917_094122_857.webp';

/* ------------------------------ 登录页 ------------------------------ */
const __LOGIN_CSS = `
:host{all:initial}
#ioriLogin{position:absolute;inset:0;z-index:1;overflow:auto;display:flex;flex-direction:column;
  width:100%;height:100%;
  font-size:16px;line-height:1.5;text-align:left;letter-spacing:normal;word-break:normal;
  writing-mode:horizontal-tb;direction:ltr;text-transform:none;white-space:normal;
  background:
    radial-gradient(900px 620px at 78% 12%, #efe6ff 0%, rgba(239,230,255,0) 60%),
    radial-gradient(760px 520px at 12% 82%, #e8ecff 0%, rgba(232,236,255,0) 62%),
    radial-gradient(rgba(124,90,220,.10) 1px, transparent 1px) 0 0/18px 18px,
    linear-gradient(180deg,#fbfaff,#f5f2fd 55%,#f7f6fc);
  font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;
  color:#1b1830;
}
#ioriLogin *{box-sizing:border-box}
.iori-top{display:flex;align-items:center;justify-content:space-between;gap:16px;
  padding:26px clamp(18px,5vw,72px) 0}
.iori-brand{display:flex;align-items:center;gap:12px}
.iori-mark{width:46px;height:46px;border-radius:14px;background:linear-gradient(145deg,#8b5cf6,#6d28d9);
  display:grid;place-items:center;box-shadow:0 10px 22px rgba(109,40,217,.28);overflow:hidden;flex:0 0 auto}
.iori-mark img{width:100%;height:100%;object-fit:cover}
.iori-brand b{display:block;font-size:17px;letter-spacing:.06em;font-weight:700}
.iori-brand i{display:block;font-size:10px;letter-spacing:.34em;color:#8b85a6;font-style:normal;margin-top:3px}
.iori-back{margin-left:auto;font-size:13px;color:#6f6a8a;text-decoration:none;
  padding:8px 14px;border-radius:10px;border:1px solid transparent;transition:.18s}
.iori-back:hover{color:#6d28d9;border-color:#e2dcf5;background:#fff}
.iori-main{flex:1;display:grid;grid-template-columns:minmax(0,1.06fr) minmax(0,.94fr);
  gap:clamp(24px,5vw,72px);align-items:center;
  padding:clamp(22px,4vh,48px) clamp(18px,5vw,72px) clamp(28px,5vh,56px);
  max-width:1320px;width:100%;margin:0 auto}
.iori-eyebrow{display:flex;align-items:center;gap:9px;font-size:12.5px;letter-spacing:.12em;color:#8b85a6;margin:0 0 18px}
.iori-dot{width:7px;height:7px;border-radius:50%;background:#8b5cf6;box-shadow:0 0 0 4px rgba(139,92,246,.14)}
.iori-hero h1{margin:0;font-size:clamp(30px,4.3vw,50px);line-height:1.24;letter-spacing:-.02em;font-weight:800}
.iori-hero h1 em{font-style:normal;background:linear-gradient(100deg,#8b5cf6,#6d28d9 70%);
  -webkit-background-clip:text;background-clip:text;color:transparent}
.iori-sub{margin:18px 0 26px;color:#615c7a;font-size:14px;line-height:1.95}
.iori-stack{position:relative;max-width:400px}
.iori-fake{background:#fff;border-radius:16px;padding:14px 16px 8px;
  box-shadow:0 18px 44px rgba(88,66,160,.14),0 2px 0 #efeaf9}
.iori-fake-head{display:flex;align-items:center;gap:5px;font-size:11px;color:#9a94b5;padding-bottom:8px}
.iori-fake-head i{width:6px;height:6px;border-radius:50%;background:#ded9ec;display:block}
.iori-fake-head span{margin-left:8px}
.iori-fake-sub{font-size:12px;color:#8b85a6;padding:4px 0 8px}
.iori-row{display:flex;align-items:center;gap:10px;padding:9px 8px;border-radius:10px}
.iori-row:hover{background:#faf8ff}
.iori-row b{display:block;font-size:12.5px;font-weight:600}
.iori-row small{display:block;font-size:10.5px;color:#9a94b5;margin-top:2px}
.iori-ico{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;font-size:14px;flex:0 0 auto}
.iori-badge{position:absolute;right:-10px;bottom:-14px;background:#fff;border-radius:999px;
  padding:8px 14px;font-size:11.5px;color:#0f9d68;display:flex;align-items:center;gap:6px;
  box-shadow:0 10px 24px rgba(88,66,160,.16)}
.iori-foot{margin:22px 0 0;font-size:11px;color:#a49fbb;letter-spacing:.08em;
  border-top:1px dashed #e4dff2;padding-top:12px;max-width:400px}
.iori-panel{background:#fff;border-radius:22px;padding:clamp(24px,3vw,38px);
  box-shadow:0 26px 70px rgba(74,54,140,.14),0 0 0 1px rgba(139,92,246,.06);max-width:470px;width:100%;
  justify-self:center}
.iori-welcome{font-size:10.5px;letter-spacing:.24em;color:#a49fbb;margin:0 0 10px;font-weight:600}
.iori-panel h2{margin:0;font-size:24px;font-weight:800;letter-spacing:-.01em}
.iori-desc{margin:8px 0 22px;font-size:12.5px;color:#6f6a8a;line-height:1.7}
.iori-label{display:block;font-size:12px;font-weight:600;color:#3a3552;margin:0 0 8px}
.iori-field{display:flex;align-items:center;gap:9px;border:1.5px solid #e6e1f3;border-radius:12px;
  padding:2px 12px;background:#fbfaff;transition:.18s;margin-bottom:18px}
.iori-field:focus-within{border-color:#8b5cf6;background:#fff;box-shadow:0 0 0 4px rgba(139,92,246,.12)}
.iori-avatar{width:26px;height:26px;border-radius:50%;object-fit:cover;flex:0 0 auto;background:#ede7fb}
.iori-field input{flex:1;border:0;background:transparent;outline:none;padding:12px 0;font-size:13.5px;color:#1b1830;min-width:0}
.iori-field input::placeholder{color:#b0aac6}
.iori-select{appearance:none;width:100%;padding:13px 12px;font-size:13.5px;color:#1b1830;
  background-image:linear-gradient(45deg,transparent 49%,#8b85a6 50%),linear-gradient(-45deg,transparent 49%,#8b85a6 50%);
  background-position:calc(100% - 18px) 55%,calc(100% - 13px) 55%;background-size:5px 5px,5px 5px;
  background-repeat:no-repeat}
.iori-tip{margin:-8px 0 18px;font-size:11px;color:#a49fbb}
.iori-btn{width:100%;border:0;border-radius:12px;padding:15px 18px;cursor:pointer;
  background:linear-gradient(135deg,#8b5cf6,#6d28d9);color:#fff;font-size:14.5px;font-weight:700;letter-spacing:.14em;
  display:flex;align-items:center;justify-content:center;gap:10px;transition:.18s;
  box-shadow:0 14px 30px rgba(109,40,217,.30)}
.iori-btn:hover{transform:translateY(-1px);box-shadow:0 18px 36px rgba(109,40,217,.36)}
.iori-btn:active{transform:translateY(0)}
.iori-btn[disabled]{opacity:.65;cursor:default}
.iori-err{min-height:16px;margin:10px 0 0;font-size:12px;color:#e2495c;text-align:center}
.iori-legal{margin:18px 0 0;padding-top:16px;border-top:1px solid #f1edfa;text-align:center;
  font-size:11px;color:#a49fbb}
@media (max-width:940px){
  .iori-main{grid-template-columns:1fr;gap:26px;align-items:start}
  .iori-stack{display:none}
  .iori-panel{max-width:none}
  .iori-hero h1{font-size:31px}
}
`;

const __LOGIN_JS = `
(function(){
  if (document.getElementById('ioriHost')) return;
  var CSS = ${JSON.stringify(__LOGIN_CSS)};
  var AV = ${JSON.stringify(__AVATAR)};
  var rows = [
    ['\\u2728','#f3ecff','#8b5cf6','\\u7075\\u611f\\u4e0e\\u521b\\u610f','\\u8ba9\\u597d\\u60f3\\u6cd5\\u968f\\u65f6\\u53d1\\u751f'],
    ['\\u25a4','#eaf1ff','#3b82f6','\\u9605\\u8bfb\\u4e0e\\u63a2\\u7d22','\\u603b\\u6709\\u65b0\\u7684\\u4e16\\u754c\\u503c\\u5f97\\u53d1\\u73b0'],
    ['\\u23f1','#fff3e3','#f59e0b','\\u65e5\\u5e38\\u4e0e\\u6548\\u7387','\\u628a\\u65f6\\u95f4\\u7559\\u7ed9\\u91cd\\u8981\\u7684\\u4e8b']
  ].map(function(r){
    return '<div class="iori-row"><span class="iori-ico" style="background:' + r[1] + ';color:' + r[2] + '">' + r[0] + '</span>'
      + '<span><b>' + r[3] + '</b><small>' + r[4] + '</small></span></div>';
  }).join('');

  var html = ''
    + '<header class="iori-top">'
    +   '<div class="iori-brand"><span class="iori-mark"><img src="' + AV + '" alt=""></span>'
    +     '<span><b>\\u7070\\u8272\\u8f68\\u8ff9</b><i>IORI NAV</i></span></div>'
    +   '<a class="iori-back" href="#" id="ioriBack">\\u2190 \\u8fd4\\u56de\\u9996\\u9875</a>'
    + '</header>'
    + '<main class="iori-main">'
    +   '<section class="iori-hero">'
    +     '<p class="iori-eyebrow"><span class="iori-dot"></span>\\u4f60\\u7684\\u4e16\\u754c\\uff0c\\u4e95\\u7136\\u6709\\u5e8f</p>'
    +     '<h1>\\u6536\\u85cf\\u6bcf\\u4e00\\u4efd\\u7075\\u611f\\uff0c<br><em>\\u7559\\u4e0b\\u81ea\\u5df1\\u7684\\u8f68\\u8ff9\\u3002</em></h1>'
    +     '<p class="iori-sub">\\u8ba9\\u6563\\u843d\\u7684\\u597d\\u7f51\\u7ad9\\u6709\\u5904\\u53ef\\u5f52\\u3002<br>\\u4ece\\u8fd9\\u91cc\\uff0c\\u7ee7\\u7eed\\u6574\\u7406\\u4f60\\u559c\\u6b22\\u7684\\u4e16\\u754c\\u3002</p>'
    +     '<div class="iori-stack"><div class="iori-fake">'
    +       '<div class="iori-fake-head"><i></i><i></i><i></i><span>\\u6211\\u7684\\u6536\\u85cf\\u5939</span></div>'
    +       '<div class="iori-fake-sub">\\u4e3a\\u70ed\\u7231\\uff0c\\u7559\\u4e00\\u4e2a\\u4f4d\\u7f6e</div>'
    +       rows
    +     '</div><div class="iori-badge">\\u2713 \\u7f8e\\u597d\\uff0c\\u5df2\\u6536\\u85cf</div></div>'
    +     '<p class="iori-foot">\\u2014 \\u4e00\\u4e2a\\u5c5e\\u4e8e\\u4f60\\u7684\\u4e92\\u8054\\u7f51\\u89d2\\u843d</p>'
    +   '</section>'
    +   '<section class="iori-panel">'
    +     '<p class="iori-welcome">WELCOME BACK \\u00b7 \\u6b22\\u8fce\\u56de\\u6765</p>'
    +     '<h2>\\u7ba1\\u7406\\u5458\\u767b\\u5f55</h2>'
    +     '<p class="iori-desc">\\u6b22\\u8fce\\u56de\\u6765\\uff0c\\u7ee7\\u7eed\\u6253\\u7406\\u4f60\\u7684\\u53cd\\u4ee3\\u8282\\u70b9\\u3002</p>'
    +     '<form id="ioriForm" autocomplete="on">'
    +       '<label class="iori-label" for="ioriPass">\\u7ba1\\u7406\\u5458</label>'
    +       '<div class="iori-field"><img class="iori-avatar" src="' + AV + '" alt="\\u5934\\u50cf" onerror="this.style.visibility=\\'hidden\\'">'
    +       '<input id="ioriPass" type="password" placeholder="\\u8bf7\\u8f93\\u5165\\u7ba1\\u7406\\u5458\\u5bc6\\u7801" autocomplete="current-password"></div>'
    +       '<label class="iori-label" for="ioriKeep">\\u767b\\u5f55\\u6709\\u6548\\u671f</label>'
    +       '<select id="ioriKeep" class="iori-field iori-select">'
    +         '<option value="1">1 \\u5929</option><option value="7">7 \\u5929</option><option value="30">30 \\u5929</option>'
    +       '</select>'
    +       '<p class="iori-tip">\\u516c\\u5171\\u8bbe\\u5907\\u5efa\\u8bae\\u9009\\u62e9 1 \\u5929\\uff0c\\u5e76\\u5728\\u4f7f\\u7528\\u540e\\u9000\\u51fa\\u3002</p>'
    +       '<button class="iori-btn" type="submit" id="ioriGo">\\u767b \\u5f55 <span>\\u2192</span></button>'
    +       '<p class="iori-err" id="ioriErr"></p>'
    +     '</form>'
    +     '<p class="iori-legal">\\ud83d\\udd12 \\u4ec5\\u9650\\u7ba1\\u7406\\u5458\\u8bbf\\u95ee \\u00b7 \\u59a5\\u5584\\u4fdd\\u7ba1\\u4f60\\u7684\\u5bc6\\u7801</p>'
    +   '</section>'
    + '</main>';

  var host = document.createElement('div');
  host.id = 'ioriHost';
  host.style.cssText = 'position:fixed;inset:0;z-index:99990;margin:0;padding:0';
  var root = host.attachShadow({ mode: 'open' });
  root.innerHTML = '<style>' + CSS + '<\/style><div id="ioriLogin">' + html + '</div>';
  (document.body || document.documentElement).appendChild(host);

  var box = root.getElementById('ioriLogin');
  var pass = root.getElementById('ioriPass');
  var err = root.getElementById('ioriErr');
  var go = root.getElementById('ioriGo');

  root.getElementById('ioriBack').addEventListener('click', function(e){
    e.preventDefault();
    host.style.display = 'none';
  });

  root.getElementById('ioriForm').addEventListener('submit', async function(e){
    e.preventDefault();
    var v = pass.value.trim();
    if (!v) { err.textContent = '\\u8bf7\\u8f93\\u5165\\u5bc6\\u7801'; pass.focus(); return; }
    err.textContent = '';
    go.disabled = true;
    go.textContent = '\\u767b\\u5f55\\u4e2d\\u2026';
    try {
      var r = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pass: v }) });
      var d = await r.json();
      if (d && d.success) { location.reload(); return; }
      err.textContent = (d && d.error) || '\\u5bc6\\u7801\\u9519\\u8bef';
    } catch (x) { err.textContent = '\\u7f51\\u7edc\\u5f02\\u5e38\\uff0c\\u8bf7\\u91cd\\u8bd5'; }
    go.disabled = false;
    go.innerHTML = '\\u767b \\u5f55 <span>\\u2192</span>';
  });

  setTimeout(function(){ if (pass) pass.focus(); }, 120);
})();
`;

/* ------------------------------ 面板：四格漫画 ------------------------------ */
const __COMIC_CSS = `
html[data-comic]{
  --cmi-ink:#14110f; --cmi-paper:#f5f0e3; --cmi-card:#fffdf6;
  --cmi-soft:#efe9d9; --cmi-text:#17140f; --cmi-sub:#5d5546; --cmi-accent:#7c3aed;
  --cmi-yellow:#ffd84d;
  color-scheme:light;
}
html[data-comic] body{
  background-color:var(--cmi-paper)!important;
  background-image:
    radial-gradient(rgba(20,17,15,.16) 1px, transparent 1px),
    radial-gradient(rgba(20,17,15,.07) 1px, transparent 1px)!important;
  background-size:16px 16px, 8px 8px!important;
  background-position:0 0, 4px 4px!important;
  color:var(--cmi-text)!important;
  font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif!important;
}
html[data-comic] body::before,html[data-comic] body::after{display:none!important}
html[data-comic].dark,html[data-comic] body.dark{background-color:var(--cmi-paper)!important;color:var(--cmi-text)!important}

/* 顶栏 */
html[data-comic] body .topbar{
  background:#fffdf6!important; border-bottom:3px solid var(--cmi-ink)!important;
  box-shadow:0 3px 0 rgba(20,17,15,.12)!important; backdrop-filter:none!important;
  color:var(--cmi-text)!important;
}
html[data-comic] body .topbar-brand,html[data-comic] body .topbar-title{font-weight:800!important;color:var(--cmi-ink)!important}
html[data-comic] body .topbar-title small,html[data-comic] body .rtt-pill{color:var(--cmi-sub)!important}

/* 每一张卡 = 一格漫画 */
html[data-comic] body .card,
html[data-comic] body .chart-panel,
html[data-comic] body .modal-box{
  position:relative!important;
  background:var(--cmi-card)!important;
  background-image:none!important;
  border:3px solid var(--cmi-ink)!important;
  border-radius:5px!important;
  box-shadow:6px 6px 0 var(--cmi-ink)!important;
  backdrop-filter:none!important; -webkit-backdrop-filter:none!important;
  color:var(--cmi-text)!important;
}
html[data-comic] body.dark .card,html[data-comic] body.dark .chart-panel,
html[data-comic] body.dark .modal-box{background:var(--cmi-card)!important;color:var(--cmi-text)!important}
html[data-comic] body .card:hover,html[data-comic] body .chart-panel:hover{
  transform:translate(-1px,-1px)!important;
  box-shadow:8px 8px 0 var(--cmi-ink)!important;
}
html[data-comic] body .card>.card-header{
  border-bottom:2px dashed rgba(20,17,15,.35)!important;
  padding-bottom:10px!important; margin-bottom:14px!important;
}
html[data-comic] body .card h2,html[data-comic] body .card h3,html[data-comic] body .card-header h2{
  font-weight:900!important; letter-spacing:-.02em!important; color:var(--cmi-ink)!important;
}
html[data-comic] body .card h2{font-size:18px!important}
html[data-comic] body .card-header h2{font-size:18px!important}
html[data-comic] body .card h2 span,html[data-comic] body .card-header h2 span,
html[data-comic] body .card h2 b,html[data-comic] body .card-header h2 b{color:var(--cmi-ink)!important}
html[data-comic] body .card-sub{color:#8a8170!important;font-weight:600!important}

/* 四格：两列，宽内容整行 */
html[data-comic] body #view-nodes.active{
  display:grid!important; grid-template-columns:repeat(2,minmax(0,1fr))!important;
  gap:24px!important; align-content:start!important;
}
html[data-comic] body #view-nodes>#deploy-card,
html[data-comic] body #view-nodes>.cmi-wide,
html[data-comic] body #view-nodes>.card:has(#list-grid),
html[data-comic] body #view-nodes>.card:has(.table-wrapper),
html[data-comic] body #view-nodes>.card:has(.node-grid){grid-column:1/-1!important}
@media (max-width:900px){
  html[data-comic] body #view-nodes.active{grid-template-columns:1fr!important}
}

/* 编号徽章：贴在每一格的标题前 */
/* 编号徽章：由 JS 插在每个卡片最前面（不依赖 ::before，避开站点的装饰层） */
html[data-comic] body .cmi-num{
  display:inline-block; margin:0 10px 8px 0;
  background:var(--cmi-ink); color:#fffdf6; font-size:11px; font-weight:800;
  letter-spacing:.06em; padding:3px 9px; border-radius:3px; line-height:1.35;
}
html[data-comic] body .hero-card>.cmi-num{margin-left:0}
/* 站点自带的背景水印文字：漫画风里多余，收掉 */
html[data-comic] body .dm-layer{display:none!important}

/* 按钮：贴纸感 */
html[data-comic] body .btn-submit,html[data-comic] body .btn-primary,
html[data-comic] body .chip,html[data-comic] body .tb-icon-btn{
  border:2.5px solid var(--cmi-ink)!important; border-radius:4px!important;
  box-shadow:3px 3px 0 var(--cmi-ink)!important; font-weight:800!important;
  background-image:none!important; background:var(--cmi-yellow)!important; color:var(--cmi-ink)!important;
  transition:transform .12s ease, box-shadow .12s ease!important;
}
html[data-comic] body .btn-submit:hover,html[data-comic] body .chip:hover,
html[data-comic] body .tb-icon-btn:hover{
  transform:translate(-1px,-1px)!important; box-shadow:4px 4px 0 var(--cmi-ink)!important;
}
html[data-comic] body .btn-submit:active,html[data-comic] body .chip:active{
  transform:translate(2px,2px)!important; box-shadow:1px 1px 0 var(--cmi-ink)!important;
}
html[data-comic] body .purge-mini{
  background:var(--cmi-yellow)!important;border:2px solid var(--cmi-ink)!important;
  box-shadow:2px 2px 0 var(--cmi-ink)!important;color:var(--cmi-ink)!important;
}

/* 输入 / 选择 */
html[data-comic] body input,html[data-comic] body select,html[data-comic] body textarea{
  background:#fff!important; border:2.5px solid var(--cmi-ink)!important; border-radius:4px!important;
  box-shadow:none!important; color:var(--cmi-ink)!important; font-weight:600!important;
}
html[data-comic] body input:focus,html[data-comic] body select:focus,
html[data-comic] body textarea:focus{
  outline:none!important; box-shadow:0 0 0 3px rgba(124,58,237,.28)!important;
  border-color:var(--cmi-accent)!important;
}
/* 药丸 / 标签 */
html[data-comic] body .stat-pill,html[data-comic] body .badge,html[data-comic] body .tag,
html[data-comic] body .hero-chip{
  background:#fff!important; background-image:none!important; color:var(--cmi-ink)!important;
  border:2px solid var(--cmi-ink)!important; border-radius:999px!important;
  box-shadow:2px 2px 0 var(--cmi-ink)!important; font-weight:700!important;
}
/* 节点卡 */
html[data-comic] body .node-grid>div,html[data-comic] body .node-card,
html[data-comic] body .emby-card{
  background:#fff!important; color:var(--cmi-text)!important;
  border:2.5px solid var(--cmi-ink)!important; border-radius:5px!important;
  box-shadow:4px 4px 0 var(--cmi-ink)!important;
}
html[data-comic] body .node-grid>div:hover{
  transform:translate(-1px,-1px)!important;box-shadow:6px 6px 0 var(--cmi-ink)!important;
}
/* 表格 */
html[data-comic] body table{
  border:2.5px solid var(--cmi-ink)!important;border-radius:4px!important;overflow:hidden;
  background:#fff!important;color:var(--cmi-text)!important;
}
html[data-comic] body th{
  background:var(--cmi-soft)!important;color:var(--cmi-ink)!important;
  font-weight:800!important;border-bottom:2px solid var(--cmi-ink)!important;
}
html[data-comic] body th,html[data-comic] body td{border-color:rgba(20,17,15,.28)!important}
html[data-comic] body tr:hover td{background:#fff8dd!important}
/* 弹窗 */
html[data-comic] body .modal-mask{background:rgba(30,24,14,.5)!important;backdrop-filter:none!important}
html[data-comic] body .modal-head{border-bottom:2px dashed rgba(20,17,15,.35)!important}
html[data-comic] body h1{font-weight:900!important;letter-spacing:-.02em!important;color:var(--cmi-ink)!important}
html[data-comic] body .hero-card{background:#fff8dd!important}

/* ===== v3：不规则四格 · 轻量化 ===== */
html[data-comic]{--cmi-paper:#f6f1e6;--cmi-card:#fffdf8}
html[data-comic] body{
  background-image:radial-gradient(rgba(20,17,15,.08) 1px,transparent 1px),radial-gradient(rgba(20,17,15,.045) 1px,transparent 1px)!important;
  background-size:22px 22px,11px 11px!important; background-position:0 0,5px 5px!important;
}
html[data-comic] body .card,html[data-comic] body .modal-box{
  border-width:2.5px!important; border-radius:3px!important;
  box-shadow:4px 4px 0 rgba(20,17,15,.92)!important;
}
html[data-comic] body .card:hover{box-shadow:5px 5px 0 rgba(20,17,15,.92)!important}
html[data-comic] body #view-nodes.active{
  grid-template-columns:minmax(0,.84fr) minmax(0,1.16fr)!important;
  align-items:start!important; column-gap:20px!important; row-gap:20px!important;
}
html[data-comic] body #view-nodes>.card{transform:rotate(-.3deg)}
html[data-comic] body #view-nodes>.card:nth-child(2n){transform:rotate(.32deg)}
html[data-comic] body #view-nodes>.card:hover{transform:rotate(0deg)!important}
html[data-comic] body #view-nodes>.mode-cards-card{grid-column:1!important;transform:rotate(-.36deg)}
html[data-comic] body #view-nodes>#cmiGeoCard{grid-column:2!important;transform:rotate(.3deg);align-self:stretch}
#cmiGeoCard .card-header{margin-bottom:8px}
#cmiGeoBody{display:flex;flex-direction:column;gap:9px}
#cmiGeoBody>div:first-child{
  margin:0!important;padding:8px 10px!important;border:2px solid rgba(20,17,15,.5)!important;
  border-radius:6px!important;background:#fff!important;overflow:hidden;
}
#cmiGeoBody canvas{max-width:100%!important;height:auto!important}
#cmiGeoBody #geoStage3d,#cmiGeoBody #geoStageWorld,#cmiGeoBody #geoStageChina{max-height:300px;overflow:hidden}
#cmiGeoBody .stat-pills{gap:6px!important;flex-wrap:wrap!important}
#cmiGeoBody .stat-pill{
  font-size:11.5px!important;padding:4px 9px!important;border-width:1.5px!important;
  box-shadow:2px 2px 0 rgba(20,17,15,.85)!important;
}
#cmiGeoBody #geoSummary{font-size:11.5px!important;line-height:1.6!important;margin:2px 0 0!important}
.cmi-geo-note{
  grid-column:1/-1;font-size:12.5px;line-height:1.7;padding:8px 10px;margin:0 0 10px;
  border:1.5px dashed rgba(20,17,15,.45);border-radius:6px;background:#fff8dd;
}
#cmiAccountCard .card-header{margin-bottom:6px}
html[data-comic] body #view-nodes>.mode-cards-card{align-self:start}
html[data-comic] body #view-nodes>.mode-cards-card .mode-cards{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important;align-content:start}
html[data-comic] body #view-nodes>.mode-cards-card .mode-cards>div{min-height:74px}
#cmiGeoBody #geoStage3d{height:auto!important}
#cmiGeoBody #geoStage3d canvas{width:100%!important;height:auto!important}
`;
const __COMIC_JS = `
(function(){
  // 漫画风是纸白底：先把站点的深色主题关掉，避免 var() 被 body.dark 里的暗色覆盖
  function lighten(){
    try{
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
    }catch(e){}
  }
  lighten();
  document.addEventListener('DOMContentLoaded', lighten);
  // 给每一格写上「第 N 格」
  function number(){
    try{
      var vn = document.getElementById('view-nodes');
      if (!vn) return;
      var n = 0;
      var narrow = [];
      [].forEach.call(vn.children, function(el){
        if (!el.classList || !el.classList.contains('card')) return;
        if (el.offsetParent === null) return;   // 隐藏的卡（比如 0 条提醒）不占格号、不占列
        n++;
        // 宽内容整行；窄格子两两并排，落单的也整行，别留半列空白
        var wide = el.id === 'deploy-card' || (el.id !== 'cmiGeoCard' && !!el.querySelector('#list-grid, .node-grid, .table-wrapper, canvas'));
        el.classList.toggle('cmi-wide', wide);
        el.classList.toggle('cmi-narrow', !wide);
        if (!wide) narrow.push(el);
        if (el.querySelector(':scope > .cmi-num')) return;
        var s = document.createElement('span');
        s.className = 'cmi-num';
        s.textContent = '第 ' + n + ' 格';
        el.insertBefore(s, el.firstChild);
      });
      if (narrow.length % 2 === 1) {
        var last = narrow[narrow.length - 1];
        last.classList.remove('cmi-narrow');
        last.classList.add('cmi-wide');
      }
    }catch(e){}
  }
  number();
  [500, 1500, 3000].forEach(function(t){ setTimeout(number, t); });
  window.addEventListener('load', number);
  document.addEventListener('click', function(){ setTimeout(number, 320); }, true);

  // ==== v3：3D 地图搬进第 2 格右侧；账户设置并进面板设置 ====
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
        card.innerHTML = '<div class="card-header"><h2>访问者分布</h2>' +
          '<div class="card-sub">近 7 天 · 拖动旋转，悬停查看详情</div></div>' +
          '<div id="cmiGeoBody"></div>';
        modes.parentNode.insertBefore(card, modes.nextSibling);
      }
      var body = document.getElementById('cmiGeoBody');
      if (!body) return;
      if (box.parentNode !== body) {
        body.appendChild(box);
        var pills = document.querySelectorAll('#dashboardModal .stat-pills');
        for (var i = 0; i < pills.length; i++) body.appendChild(pills[i]);
        var mask = document.getElementById('dashboardModal');
        var mb = mask && mask.querySelector('.modal-box');
        if (mb && !mb.querySelector('.cmi-geo-note')) {
          var note = document.createElement('div');
          note.className = 'cmi-geo-note';
          note.textContent = '3D 地图与流量数据已固定到面板「访问者分布」格子里，这里只看明细就好。';
          mb.insertBefore(note, mb.children[1] || null);
        }
        window.dispatchEvent(new Event('resize'));
        setTimeout(function(){ window.dispatchEvent(new Event('resize')); }, 500);
        // 地图数据只在大屏弹窗打开时才拉；在隐藏状态下开一次、画完就关，画布留在格子里
        // 面板脚本的函数都在页面全局，直接拉数据 + 重绘，不用真的打开大屏弹窗
        var bootGeo = function(){
          if (typeof window.loadVisitorGeo !== "function" || typeof window.geoDraw !== "function") return;
          try {
            Promise.resolve(window.loadVisitorGeo()).then(function(){
              try { window.geoDraw(); } catch (e) {}
            }, function(){});
          } catch (e) {}
        };
        bootGeo(); setTimeout(bootGeo, 1000); setTimeout(bootGeo, 2600);
      }
    }catch(e){}
  }

  function mergeAccount(){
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
        card.innerHTML = '<div class="card-header"><h2>账户与头像</h2>' +
          '<div class="card-sub">密码、头像、通知与子账号都在这一页</div></div>' +
          '<div id="cmiAccountBody"></div>';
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
          tip.textContent = '账户与头像已并进「设置」页，不用再单独开这个弹窗。';
          mb.appendChild(tip);
        }
      }
      var logo = document.querySelector('.topbar-logo');
      if (logo && logo.getAttribute('onclick') !== "switchDsView('settings')") {
        logo.setAttribute('onclick', "switchDsView('settings')");
      }
    }catch(e){}
  }

  function v3(){ geoCard(); mergeAccount(); }
  v3();
  [500, 1400, 2600, 4000].forEach(function(t){ setTimeout(v3, t); });
  window.addEventListener('load', v3);
  try{
    var mo = new MutationObserver(function(){ setTimeout(v3, 120); });
    var sv = document.getElementById('view-settings');
    if (sv) mo.observe(sv, { childList: true });
    var vn2 = document.getElementById('view-nodes');
    if (vn2) mo.observe(vn2, { childList: true });
  }catch(e){}


  function expand(){
    try{
      var g = document.getElementById('list-grid');
      if (!g) return;
      if (g.style.display === 'none' && g.children.length) {
        if (typeof window.toggleNodesCollapse === 'function') window.toggleNodesCollapse();
        else { g.style.display = 'grid'; }
      }
    }catch(e){}
  }
  [400, 1200, 2400, 4200].forEach(function(t){ setTimeout(expand, t); });
  // 数据是异步渲染的：节点列表一有内容就展开一次（只自动展开，不打扰手动收起）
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
  return html + payload;   // 面板模板本身没有 </body>，直接接在末尾
};

const __origHtmlResponse = htmlResponse;
htmlResponse = function (request, base, tag, lg) {
  try {
    if (typeof base === 'string') {
      if (tag === 'panel' && base.indexOf('data-comic') < 0) {
        base = __inject(base.replace('<html', '<html data-comic="1"'), __COMIC_CSS, __COMIC_JS, 'comic');
      } else if (tag === 'landing' && base.indexOf('ioriLogin') < 0) {
        base = __inject(base, '', __LOGIN_JS, 'iori');
      }
    }
  } catch (e) { /* 注入失败就原样返回 */ }
  return __origHtmlResponse(request, base, tag, lg);
};

// 注：面板脚本跑在浏览器作用域，本模块是 Worker 侧，两者不通 —— 地图初始化只能靠页面里的 openDashboard()
