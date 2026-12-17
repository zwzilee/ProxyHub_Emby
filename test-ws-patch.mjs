// 验证：Upgrade: websocket 的请求被 geo-patch 接走并原样打到源站，而不是落进主体的 new Response() 包装
const mod = await import('./src/obf-test.mjs');
const handler = mod.default;

const calls = [];
globalThis.fetch = async (req) => {
  calls.push({ url: req.url, upgrade: req.headers.get('upgrade'), method: req.method });
  return new Response('switching', { status: 200, headers: { 'x-stub': 'ws' } });
};

const DB = {
  prepare() {
    return {
      all: async () => ({ results: [
        { prefix: 'emby', target: 'https://node1.example.com' },
        { prefix: 'team/emby', target: 'https://node2.example.com' },
      ] }),
    };
  },
};

function req(path, upgrade) {
  const headers = { 'user-agent': 'SenPlayer/6.2.2', host: 'emby.qwwp.us.ci' };
  if (upgrade) { headers['upgrade'] = 'websocket'; headers['connection'] = 'Upgrade'; headers['sec-websocket-version'] = '13'; headers['sec-websocket-key'] = 'dGhlIHNhbXBsZSBub25jZQ=='; }
  return new Request('https://emby.qwwp.us.ci' + path, { headers });
}

const env = { DB, CF_ACCOUNT_ID: 'x', CF_API_TOKEN: 'y' };
const ctx = { waitUntil() {}, passThroughOnException() {} };

// 1. 最长前缀命中 team/emby
let r = await handler.fetch(req('/team/emby/embywebsocket?api_key=1&deviceId=d1', true), env, ctx);
console.log('case1 status', r.status, 'url', calls.at(-1) && calls.at(-1).url, 'upgrade', calls.at(-1) && calls.at(-1).upgrade);

// 2. 单段前缀
await handler.fetch(req('/emby/embywebsocket?api_key=2', true), env, ctx);
console.log('case2 url', calls.at(-1).url);

// 3. 非 ws 请求不得被吞（应落到主体，主体会尝试 D1 等，失败也有响应）
const before = calls.length;
r = await handler.fetch(req('/emby/System/Info/Public', false), env, ctx);
console.log('case3 status', r.status, 'upstreamCalls', calls.length - before);
