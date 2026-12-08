/* ==========================================================================
   日报覆盖补丁 —— 追加在「混淆版」worker.js 末尾，混淆主体一个字节不动
   --------------------------------------------------------------------------
   原理：buildDailyReport 是模块顶层的函数声明（`async function buildDailyReport(env)`），
        属于「可重新赋值的绑定」。在本文件末尾用同名赋值替换实现，上游所有调用点
        （maybeSendTgGroupDaily、/api/tg-group-send-report）自动生效，无需改混淆代码。
   内容：今日概览（播放次数昨日对比+涨跌幅）/ 流量使用量（今日、近 7 天、近 15 天、
        近 30 天，单位 GB，今日含昨日对比+涨跌幅）/ 节点 TOP10 / 播放器 TOP5 / 地区 TOP5。
   依赖：env.DB（D1）、env.CF_API_TOKEN + env.CF_ZONE_ID（Cloudflare Analytics Read）、
        env.REPORT_HOST（可选，默认 emby，用作 clientRequestHTTPHost_like 前缀）。
   ========================================================================== */

const __xNum = function (n) { return (Number(n) || 0).toLocaleString('en-US'); };

const __xPct = function (a, b) {
  const t = Number(b) || 0;
  if (!t) return '0%';
  return (Math.round(((Number(a) || 0) / t) * 1000) / 10).toFixed(1) + '%';
};

const __xBar = function (v, max, len) {
  const n = Number(v) || 0, m = Number(max) || 0, L = len || 10;
  const full = m > 0 ? Math.round((n / m) * L) : 0;
  let s = '';
  for (let i = 0; i < L; i++) s += i < full ? '▰' : '▱';
  return s;
};

// 字节 → 可读；≥5MB 用 GB 两位小数（日报主口径就是 GB），更小的退回 MB
const __xGb = function (bytes) {
  const b = Number(bytes) || 0;
  if (b >= 5368709) return (b / 1073741824).toFixed(2) + ' GB';
  if (b >= 1048576) return (b / 1048576).toFixed(1) + ' MB';
  if (b >= 1024) return Math.round(b / 1024) + ' KB';
  return b + ' B';
};

// 环比：上涨 ▲ / 下跌 ▼ / 持平 ─
const __xDelta = function (cur, prev) {
  const c = Number(cur) || 0, p = Number(prev) || 0;
  if (p <= 0) return c > 0 ? '（昨日无数据）' : '（与昨日持平）';
  const d = ((c - p) / p) * 100;
  if (Math.abs(d) < 0.05) return '─ 0.0%';
  return (d > 0 ? '▲ ' : '▼ ') + Math.abs(d).toFixed(1) + '%';
};

// 地区名：国外用 Intl 转中文，国内去掉行政区后缀
let __xDN = null;
const __xRegion = function (s) {
  const v = String(s || '').trim();
  if (!v) return '未知';
  return v.replace(/(特别行政区|维吾尔自治区|回族自治区|壮族自治区|自治区|自治州|省|市)$/, '') || v;
};
const __xCountry = function (code) {
  const c = String(code || '').trim().toUpperCase();
  if (!c) return '未知';
  try {
    __xDN = __xDN || new Intl.DisplayNames(['zh-CN'], { type: 'region' });
    return __xRegion(__xDN.of(c) || c);
  } catch (e) { return c; }
};

// Cloudflare 边缘响应字节：五个时间窗并发查一次（Adaptive 最长 4w2d，故 30 天窗取「今天+前 29 天」）
const __xUsage = async function (env) {
  if (!env || !env.CF_API_TOKEN || !env.CF_ZONE_ID) return { error: '缺少 CF_API_TOKEN / CF_ZONE_ID' };
  const hostLike = (env.REPORT_HOST || 'emby') + '%';
  const zone = String(env.CF_ZONE_ID).replace(/"/g, '');
  const nowMs = Date.now();
  const bjMid = new Date(nowMs + 8 * 3600000);
  bjMid.setUTCHours(0, 0, 0, 0);
  const dayStartISO = function (daysAgo) {
    return new Date(bjMid.getTime() - daysAgo * 86400000 - 8 * 3600000).toISOString();
  };
  const nowISO = new Date(nowMs).toISOString();
  const one = async function (geq, leq) {
    const q = 'query { viewer { zones(filter: {zoneTag: "' + zone + '"}) { '
      + 'httpRequestsAdaptiveGroups(limit: 1, filter: {datetime_geq: "' + geq + '", datetime_leq: "' + leq + '", '
      + 'clientRequestHTTPHost_like: "' + hostLike + '"}) { sum { edgeResponseBytes } count } } } }';
    try {
      const r = await fetch('https://api.cloudflare.com/client/v4/graphql', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + env.CF_API_TOKEN, 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q }),
      });
      const j = await r.json();
      if (j && j.errors && j.errors.length) return null;
      const g = j && j.data && j.data.viewer && j.data.viewer.zones && j.data.viewer.zones[0]
        && j.data.viewer.zones[0].httpRequestsAdaptiveGroups
        && j.data.viewer.zones[0].httpRequestsAdaptiveGroups[0];
      return g ? (Number(g.sum && g.sum.edgeResponseBytes) || 0) : 0;
    } catch (e) { return null; }
  };
  // 关键：宽窗口的 Adaptive 查询只算「完整小时」，窄窗口（今天）含当前未走完的小时，
  // 直接查 7/15/30 天会得到比「今天」还小的数。所以这里改成「互不重叠的区间」再累加：
  //   今天 | 昨天 | 第 2~6 天 | 第 7~14 天 | 第 15~29 天
  // 每个后段都从上一个边界开始，累加出来天然单调，也不会重复计算。
  const seg = await Promise.all([
    one(dayStartISO(0), nowISO),        // 今天（含当前小时）
    one(dayStartISO(1), dayStartISO(0)), // 昨天整日
    one(dayStartISO(6), dayStartISO(1)), // 第 2~6 天
    one(dayStartISO(14), dayStartISO(6)), // 第 7~14 天
    one(dayStartISO(29), dayStartISO(14)), // 第 15~29 天
  ]);
  const [sToday, sYday, s2_6, s7_14, s15_29] = seg;
  const bad = seg.some(function (v) { return v === null; });
  const add = function (a, b) { return (a === null || b === null) ? null : a + b; };
  // 近 7 天 = 今天 + 昨天 + 第 2~6 天；原来漏了昨天，日报里的 7 天总量会少一整天的流量
  const d7 = add(add(sToday, sYday), s2_6);
  const d15 = add(d7, s7_14);
  const d30 = add(d15, s15_29);
  return { today: sToday, yday: sYday, d7: d7, d15: d15, d30: d30, partial: bad };
};

buildDailyReport = async function (env) {
  try {
    const nowCst = new Date(Date.now() + 8 * 3600000);
    const todayStr = nowCst.toISOString().split('T')[0];
    const ydayStr = new Date(nowCst.getTime() - 86400000).toISOString().split('T')[0];
    const WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const lines = [];
    lines.push('🎬 Emby 反代 · 今日日报');
    lines.push('📅 ' + todayStr + ' ' + WEEK[nowCst.getUTCDay()] + '（北京时间）');

    // ① 今日概览（播放次数带昨日对比）
    const totRow = await env.DB.prepare("SELECT COALESCE(SUM(count),0) as total, COUNT(DISTINCT prefix) as active FROM request_stats WHERE date = ? AND count > 0").bind(todayStr).first();
    const yRow = await env.DB.prepare("SELECT COALESCE(SUM(count),0) as total FROM request_stats WHERE date = ?").bind(ydayStr).first();
    const nodeRow = await env.DB.prepare("SELECT COUNT(*) as n FROM routes").first();
    const uvRow = await env.DB.prepare("SELECT COUNT(DISTINCT ip) as uv, COUNT(*) as hits FROM visitor_logs WHERE date(timestamp, '+8 hours') = ?").bind(todayStr).first();
    const totalPlays = Number((totRow && totRow.total) || 0);
    const yPlays = Number((yRow && yRow.total) || 0);
    const activeNodes = Number((totRow && totRow.active) || 0);
    const allNodes = Number((nodeRow && nodeRow.n) || 0);
    const uv = Number((uvRow && uvRow.uv) || 0);
    const hits = Number((uvRow && uvRow.hits) || 0);

    lines.push('');
    lines.push('📈 今日概览');
    lines.push('· 播放总次数：' + __xNum(totalPlays) + ' 次　昨日 ' + __xNum(yPlays) + ' 次　' + __xDelta(totalPlays, yPlays));
    lines.push('· 活跃节点：' + activeNodes + ' / ' + allNodes + ' 个');
    lines.push('· 独立访客：' + __xNum(uv) + ' 人（请求 ' + __xNum(hits) + ' 次）');
    if (uv > 0) lines.push('· 人均播放：' + (Math.round((totalPlays / uv) * 10) / 10) + ' 次');

    // ② 流量使用量：今日 / 近 7 天 / 近 15 天 / 近 30 天
    const u = await __xUsage(env);
    lines.push('');
    lines.push('💾 流量使用量');
    if (!u || u.error) {
      lines.push('· ' + ((u && u.error) || 'Cloudflare 统计不可用'));
    } else if (u.today === null) {
      lines.push('· Cloudflare Analytics 查询失败（检查 CF_API_TOKEN 权限）');
    } else {
      lines.push('· 今日：' + __xGb(u.today) + '　昨日 ' + __xGb(u.yday) + '　' + __xDelta(u.today, u.yday));
      lines.push('· 近 7 天：' + (u.d7 === null ? '查询失败' : __xGb(u.d7)));
      lines.push('· 近 15 天：' + (u.d15 === null ? '查询失败' : __xGb(u.d15)));
      lines.push('· 近 30 天：' + (u.d30 === null ? '查询失败' : __xGb(u.d30)));
    }

    // ③ 节点播放 TOP10
    const rs = await env.DB.prepare("SELECT prefix, SUM(count) as c FROM request_stats WHERE date = ? AND count > 0 GROUP BY prefix ORDER BY c DESC LIMIT 10").bind(todayStr).all();
    const routes = await env.DB.prepare("SELECT prefix, remark FROM routes").all();
    const rmap = {};
    for (const r of (routes.results || [])) rmap[r.prefix] = String(r.remark || '').trim() || r.prefix;
    lines.push('');
    lines.push('🔥 节点播放 TOP10');
    if (!rs.results.length) lines.push('今日暂无播放');
    else rs.results.forEach(function (r, i) {
      lines.push((i + 1) + '. ' + (rmap[r.prefix] || r.prefix) + '  ' + __xNum(r.c) + ' 次 · ' + __xPct(r.c, totalPlays));
    });

    // ④ 播放器 TOP5（复用混淆主体里的 playerNameFromUA，仅做聚合）
    const uaRaw = await env.DB.prepare("SELECT ua, COUNT(*) as c FROM visitor_logs WHERE date(timestamp, '+8 hours') = ? GROUP BY ua ORDER BY c DESC LIMIT 50").bind(todayStr).all();
    const uaRows = (uaRaw && uaRaw.results) || [];
    const pmap = {};
    let playerTotal = 0;
    for (const row of uaRows) {
      let name = 'Unknown';
      try { name = playerNameFromUA(row.ua) || 'Unknown'; } catch (e) { name = 'Unknown'; }
      pmap[name] = (pmap[name] || 0) + Number(row.c || 0);
      playerTotal += Number(row.c || 0);
    }
    const players = Object.keys(pmap).map(function (k) { return { name: k, count: pmap[k] }; })
      .sort(function (a, b) { return b.count - a.count; }).slice(0, 5);
    lines.push('');
    lines.push('📺 播放器 TOP5');
    if (!players.length) lines.push('今日暂无记录');
    else players.forEach(function (p, i) {
      lines.push((i + 1) + '. ' + p.name + '  ' + __xNum(p.count) + ' 次 · ' + __xPct(p.count, playerTotal));
    });

    // ⑤ 地区 TOP5
    const locRaw = await env.DB.prepare("SELECT country, region, COUNT(*) as c FROM visitor_logs WHERE date(timestamp, '+8 hours') = ? AND (country != '' OR region != '') GROUP BY country, region ORDER BY c DESC LIMIT 20").bind(todayStr).all();
    const lmap = {};
    for (const row of (locRaw.results || [])) {
      const cn = String(row.country || '').toUpperCase();
      const loc = cn === 'CN' ? __xRegion(row.region) || '中国大陆' : __xCountry(cn);
      lmap[loc] = (lmap[loc] || 0) + Number(row.c || 0);
    }
    const locs = Object.keys(lmap).map(function (k) { return { loc: k, c: lmap[k] }; })
      .sort(function (a, b) { return b.c - a.c; }).slice(0, 5);
    const locTotal = Object.keys(lmap).reduce(function (a, k) { return a + lmap[k]; }, 0);
    const locTop = locs.length ? locs[0].c : 0;
    lines.push('');
    lines.push('🌍 地区 TOP5');
    if (!locs.length) lines.push('今日暂无记录');
    else locs.forEach(function (r, i) {
      lines.push((i + 1) + '. ' + r.loc + ' ' + __xBar(r.c, locTop, 10) + ' ' + __xNum(r.c) + ' 次 · ' + __xPct(r.c, locTotal));
    });

    // ⑥ 页脚
    lines.push('');
    lines.push('────────────');
    lines.push('口径：播放与访客取自本面板数据库；流量为 Cloudflare 边缘响应字节，按北京时间整日切分、含今日实时；不足 1 GB 自动用 MB/KB 显示。');
    return lines.join('\n');
  } catch (e) {
    try { console.error('buildDailyReport(patch):', e); } catch (_) {}
    return '';
  }
};

/* ── 修上游的 ddlOnce：它把「未完成的 Promise」存进模块作用域 Map，
   一旦那次请求在 Promise 落定前结束，后续所有请求 await 这个 promise 都会抛
   "This promise was created by a request that has since ended"，
   整个 isolate 的 D1 调用全废（/api/routes、/api/nodes、保存节点都 500）。
   改成只缓存「已经落定的结果」，绝不跨请求持有 pending promise。 */
const __ddlDone = new Map();
ddlOnce = function (key, fn) {
  const hit = __ddlDone.get(key);
  if (hit !== undefined) return Promise.resolve(hit);
  return Promise.resolve().then(fn).then(function (v) {
    __ddlDone.set(key, v === undefined ? true : v);
    return v;
  });
};


/* 测试消息文案换成当前日报格式（上游那句是老的“节点TOP10/播放器前五/地区前五”） */
/* 顺手把发送端改成多目标：
   chatId 现在可以填一串目标，用逗号 / 分号 / 空格 / 换行分隔，就实现了「多管理员」；
   每项写成 `chat:threadId` 就往超级群的话题目录（子板块）里发。例：
     8734586207,-1002233445566:12,@mychannel
   上游 getTgGroupCfg 只校验 chatId 非空，store 里原样存字符串，所以不用动数据库。 */
function __tgTargets(raw) {
  const out = [];
  String(raw || '').split(/[\s,;，；|]+/).forEach(function (seg) {
    seg = seg.trim();
    if (!seg) return;
    // 支持直接粘链接：t.me/c/4498498668/406 → chat_id -1004498498668 + thread 406
    //                  t.me/mychannel/123     → @mychannel + thread 123
    let m = seg.match(/^(?:https?:\/\/)?(?:t\.me|telegram\.me)\/(?:c\/)?([A-Za-z0-9_]+)(?:\/(\d+))?\/?$/i);
    if (m) {
      const id = m[1];
      const msg = m[2] || '';
      if (/^\d+$/.test(id)) out.push({ chat: '-100' + id, thread: msg });
      else out.push({ chat: '@' + id, thread: msg });
      return;
    }
    m = seg.match(/^(-?\d+|@[A-Za-z0-9_]+)(?::(\d+))?$/);
    if (!m) { out.push({ chat: seg, thread: '' }); return; }
    out.push({ chat: m[1], thread: m[2] || '' });
  });
  return out;
}

sendTgGroup = async function (cfg, text) {
  try {
    if (typeof text === 'string' && text.indexOf('TG 群机器人日报测试成功') !== -1) {
      text = [
        '✅ 日报机器人已连通',
        '每天按设定时间（北京时间）自动推送',
        '',
        '内容：今日概览（播放 / 活跃节点 / 独立访客）',
        '· 流量使用量：今日 / 近 7 天 / 近 15 天 / 近 30 天（含环比）',
        '· 节点 TOP10 · 播放器 TOP5 · 地区 TOP5',
        '新版本发布也会同步推送'
      ].join('\n');
    }
  } catch (e) {}

  const token = String((cfg && cfg.botToken) || '').trim();
  if (!token) return false;
  const targets = __tgTargets(cfg && cfg.chatId);
  if (!targets.length) return false;

  const url = 'https://api.telegram.org/bot' + token + '/sendMessage';
  const push = async function (t, withThread) {
    const payload = { chat_id: t.chat, text: text };
    if (withThread && t.thread) payload.message_thread_id = Number(t.thread);
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (r && r.ok) return { ok: true, txt: '' };
    const txt = r ? String(await r.text()).slice(0, 200) : 'no response';
    return { ok: false, txt: txt };
  };

  let ok = 0;
  let lastErr = '';
  for (const t of targets) {
    try {
      let res = await push(t, true);
      // 话题 id 不对（不是 forum、不是话题根消息）时退一步发到群主目录，别整条丢
      if (!res.ok && t.thread) res = await push(t, false);
      if (res.ok) { ok++; continue; }
      lastErr = res.txt;
    } catch (e) {
      lastErr = String((e && e.message) || e).slice(0, 200);
    }
  }
  if (!ok && lastErr) console.warn('[cmi] tg send failed:', lastErr);
  return ok > 0;
};

/* ==========================================================================
   CF GraphQL Analytics 结果缓存
   --------------------------------------------------------------------------
   面板「流量与请求」每次加载会对今天 / 近 7 天 / 近 30 天三个窗口各发一次
   api.cloudflare.com/client/v4/graphql。CF 对这条接口的限流窗是 5 分钟 300 次
   （按账号或 token 计），连续刷新几次就会返回
   "Rate limited. Please wait and consider throttling your request speed"，
   而混淆主体会把这段原文直接透到格子里。
   这里只在 fetch 外面套一层 5 分钟 TTL 缓存：同样的 query 体在同一个 isolate 内
   5 分钟只真正打一次 CF，刷新多少下都不再加压；非 graphql 请求完全透传。
   ========================================================================== */
(function () {
  if (typeof globalThis.fetch !== 'function') return;
  var __ttl = 300 * 1000;
  var __store = globalThis.__cmiGql || (globalThis.__cmiGql = new Map());
  var __origFetch = globalThis.fetch;
  function __hash(s) {
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }
  globalThis.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    if (url.indexOf('/client/v4/graphql') < 0) return __origFetch.call(this, input, init);
    var body = (init && init.body) || '';
    var key = __hash(url + '|' + (typeof body === 'string' ? body : ''));
    var now = Date.now();
    var hit = __store.get(key);
    if (hit && hit.exp > now) {
      return Promise.resolve(new Response(hit.text, { headers: { 'content-type': 'application/json' } }));
    }
    return __origFetch.call(this, input, init).then(function (res) {
      try {
        if (res && res.status === 200) {
          return res.clone().text().then(function (t) {
            try {
              if (t.indexOf('"errors"') === -1) {
                __store.set(key, { text: t, exp: Date.now() + __ttl });
                if (__store.size > 64) {
                  var it = __store.keys().next();
                  if (!it.done) __store.delete(it.value);
                }
              }
            } catch (e) {}
            return res;
          });
        }
      } catch (e) {}
      return res;
    });
  };
})();
