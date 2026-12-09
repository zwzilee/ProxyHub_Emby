/* ==== 地理围栏补丁：只作用于 emby.qwwp.us.ci，其余子域原样透传 ====
   靠 build-obf.mjs 把主体末尾的 `export default{` 换成 `const __phUpstream={`，
   这里重新导出 default，只把 fetch 包一层；scheduled / queue 等成员由 Object.assign 原样保留。 */
const __GEO_HOSTS = ['emby.qwwp.us.ci', 'emby.qwwp.us.ci:443'];
const __GEO_ALLOW = ['CN', 'TW', 'HK', 'JP', 'SG', 'US'];

function __geoBlockPage(cc) {
  const html = '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">'
    + '<meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<title>403 · 该地区不在允许范围</title>'
    + '<style>html,body{height:100%;margin:0}body{display:flex;align-items:center;justify-content:center;'
    + 'font:15px/1.7 -apple-system,"Segoe UI",system-ui,"Microsoft YaHei",sans-serif;background:#f6f3ec;color:#232019}'
    + '.box{max-width:420px;padding:32px 28px;background:#fffef9;border:2.5px solid #232019;border-radius:14px;'
    + 'box-shadow:6px 6px 0 #232019}.t{font-size:19px;font-weight:800;margin:0 0 10px}'
    + '.k{display:inline-block;margin:0 6px 6px 0;padding:1px 8px;border:1.5px solid #232019;border-radius:6px;font-size:13px}'
    + 'p{margin:8px 0 0}</style></head><body><div class="box">'
    + '<p class="t">403 · 该地区不在允许范围</p>'
    + '<p>本入口只对以下地区开放：</p>'
    + '<p><span class="k">中国大陆</span><span class="k">台湾</span><span class="k">香港</span>'
    + '<span class="k">日本</span><span class="k">新加坡</span><span class="k">美国</span></p>'
    + '<p style="opacity:.7;font-size:13px">检测到的地区代码：' + (cc || '未知') + '</p>'
    + '</div></body></html>';
  return new Response(html, {
    status: 403,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
  });
}

export default Object.assign({}, __phUpstream, {
  fetch: async function (request, env, ctx) {
    /* /api/top5-plays：首页第 9 格「节点排行」数据源。
       放入口最前，避免被上游鉴权/静态路由抢先处理（前端才会看到「数据加载失败」）。 */
    try {
      const u = new URL(request.url);
      if (u.pathname === '/api/top5-plays') {
        const DB = env && (env.DB || env.D1);
        if (!DB) return Response.json({ success: false, error: '未绑定 D1' });
        const range = u.searchParams.get('range') === '7d' ? '7d' : 'today';
        const where = range === '7d'
          ? "p.day >= date('now','-6 days') AND p.day <= date('now','+8 hours')"
          : "p.day = date('now','+8 hours')";
        try {
          const rows = await DB.prepare(
            "SELECT r.prefix AS prefix, r.remark AS remark, IFNULL(SUM(p.cnt),0) AS plays " +
            "FROM routes r LEFT JOIN play_hits p ON r.prefix=p.prefix AND " + where + " " +
            "GROUP BY r.prefix ORDER BY plays DESC LIMIT 5"
          ).all();
          const list = ((rows && rows.results) || []).filter(r => Number(r.plays) > 0);
          return Response.json({ success: true, range, top: list });
        } catch (e) {
          return Response.json({ success: false, error: String(e && e.message || e) });
        }
      }
    } catch (e) { /* 落到上游处理 */ }
    try {
      const hdrHost = request.headers.get('host');
      let host = (hdrHost || new URL(request.url).host || '').toLowerCase();
      if (__GEO_HOSTS.indexOf(host) >= 0) {
        const cc = String((request.cf && request.cf.country) || '').toUpperCase();
        if (cc && __GEO_ALLOW.indexOf(cc) < 0) return __geoBlockPage(cc);
      }
    } catch (e) { /* 探测失败就放行，不能因为取不到 host 把正常访问挡了 */ }
    return __phUpstream.fetch(request, env, ctx);
  },
});
