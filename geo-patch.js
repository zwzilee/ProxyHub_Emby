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
