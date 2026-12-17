/* ==== 播放计数去重：同一节点 10 分钟内只算一次起播 ====
 * 上游 recordPlayHit(env, prefix) 在「stream 拉流 / POST PlaybackInfo」每次命中时 +1，
 * 一次正常播放会被播放器拆成十几条（起播探测、分片、seek、断线重连），
 * 面板上就成了「播一次 13 次」。这里覆盖同名顶层函数，按 (prefix, 10 分钟) 去重。
 * 只影响计数，不影响播放本身；窗口内被丢掉的命中不碰数据库。
 */
const __PLAY_WINDOW_MS = 10 * 60 * 1000;
const __playLast = globalThis.__playLastHit || (globalThis.__playLastHit = new Map());

recordPlayHit = async function (env, prefix) {
  if (!env.DB || !prefix) return;
  const nowMs = Date.now();
  const last = __playLast.get(prefix) || 0;
  if (nowMs - last < __PLAY_WINDOW_MS) return;      // 窗口内的重复命中，直接不计数
  __playLast.set(prefix, nowMs);
  if (__playLast.size > 500) {                       // 防内存无限涨
    for (const [k, ts] of __playLast) if (nowMs - ts > __PLAY_WINDOW_MS * 6) __playLast.delete(k);
  }
  try {
    await ensurePlayHits(env);
    const t = new Date(nowMs + 8 * 3600000);         // UTC+8
    const day = t.toISOString().split('T')[0];
    await env.DB.prepare(
      `INSERT INTO play_hits (prefix, day, hour, cnt) VALUES (?, ?, ?, 1)
       ON CONFLICT(prefix, day, hour) DO UPDATE SET cnt = cnt + 1`
    ).bind(prefix, day, t.getUTCHours()).run();
  } catch (e) { console.error('recordPlayHit:', e.message); }
};
