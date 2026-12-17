# ProxyHub_Emby 部署与日报说明（混淆版）

更新时间：2026-12-17 · 部署的是**混淆版**（官方根目录 `worker.js` 原样，仅在末尾追加 `report-patch.js` + `ui-patch.js` + `geo-patch.js` + `play-patch.js` 四段明文补丁；WebSocket 透传在 `geo-patch.js` 里）

## 一、线上现状

| 项 | 值 |
|---|---|
| Worker 名 | `emby` |
| 脚本体积 | 1,923,828 字符 ≈ 1.83 MiB（免费层上限 3 MiB） |
| D1 数据库 | `emby_proxy_db` · `ca9d3881-2542-483f-96b3-6c98ea8679ed` |
| 主入口 | https://emby.qwwp.us.ci |
| 备用入口 | https://emby.qwwp.cc.cd |
| 管理员密码 | `ADMIN_TOKEN` = `<你设的管理员密码>` |
| 绑定（共 8 个） | `DB`(D1 `ca9d3881-2542-483f-96b3-6c98ea8679ed`) · `ADMIN_TOKEN` · `CF_ACCOUNT_ID` · `CF_WORKER_NAME`(`emby`) · `CF_API_TOKEN` · `CF_DOMAIN` · `CF_ZONE_ID` · `REPORT_HOST`(默认 `emby`) |
| 绑定 `CF_DOMAIN` | 「测速与 DNS」页要用的记录名，默认 `emby.qwwp.us.ci`（Worker 路由 + 普通 CNAME，**橙云要关**（灰云）：关了才不改写内容，测速下发优选 IP 才有意义；自定义域那条 AAAA 是只读的，别用）；想换改成 `deploy.mjs` 里的 `CF_DOMAIN_BIND`（或环境变量）后重推 |
| Cron | `0 * * * *` |
| 兼容日期 | 2026-11-01 |
| 版本 | 4.1.16（混淆版内容与 `明文/worker.js` 同一份代码） |

> 本机对 `*.qwwp.cc.cd` 有链路 RST，日常用 `emby.qwwp.us.ci`。

## 二、为什么要「追加补丁」而不是改混淆代码

混淆版里所有字符串都进了 `_0x` 字典表，直接改文字等于改编码后的表，几乎不可能改对；但混淆器**没有重命名顶层函数**（`buildDailyReport`、`playerNameFromUA`、`sendTgGroup` 都还在）。

于是做法是：`worker.obf.js` = 混淆主体（一个字节没动）+ 文件末尾一段明文补丁。补丁里用同名赋值替换实现：

```js
buildDailyReport = async function (env) { /* 新日报全文 */ };
```

`async function buildDailyReport(env)` 是模块顶层的函数声明，属于可重新赋值的绑定；上游所有调用点（`maybeSendTgGroupDaily`、`POST /api/tg-group-send-report`）自动走新实现，混淆部分不受影响，也不依赖任何被压缩的局部变量名。

补丁里唯一复用的内部函数是 `playerNameFromUA(ua)`（解析客户端 UA → 播放器名），其余 SQL、格式化、Cloudflare 查询全部自带。

## 三、日报现在长这样

真实渲染（本地 `node:sqlite` 灌数据 + 真实 Cloudflare API 查流量）：

```
🎬 Emby 反代 · 今日日报
📅 2026-11-30 周一（北京时间）

📈 今日概览
· 播放总次数：5,381 次　昨日 3,767 次　▲ 42.8%
· 活跃节点：5 / 5 个
· 独立访客：167 人（请求 299 次）
· 人均播放：32.2 次

💾 流量使用量
· 今日：0.67 GB　昨日 0.52 GB　▲ 28.8%
· 近 7 天：4.13 GB
· 近 15 天：8.60 GB
· 近 30 天：15.42 GB

🔥 节点播放 TOP10
1. 家里主库  4,120 次 · 76.6%
2. NAS 备份  980 次 · 18.2%

📺 播放器 TOP5
1. Emby  120 次 · 40.1%
2. Infuse  110 次 · 36.8%

🌍 地区 TOP5
1. 北京 ▰▰▰▰▰▰▰▰▰▰ 90 次 · 30.1%
2. 广东 ▰▰▰▰▰▰▰▰▰▰ 90 次 · 30.1%
3. 美国 ▰▰▰▰▰▰▰▰▰▰ 89 次 · 29.8%

────────────
口径：播放与访客取自本面板数据库；流量为 Cloudflare 边缘响应字节，按北京时间整日切分、含今日实时；不足 1 GB 自动用 MB/KB 显示。
```

（上面流量数字是为了看清格式编的示意值；实际值以线上为准。）

### 使用量怎么算的

| 项 | 做法 |
|---|---|
| 数据源 | Cloudflare GraphQL `httpRequestsAdaptiveGroups.sum.edgeResponseBytes`（边缘响应字节 = 真实出网流量） |
| 时间窗 | 今天 0 点至今、昨天整日、第 2~6 天、第 7~14 天、第 15~29 天，五段**互不重叠**再累加成 7 / 15 / 30 天 |
| 为什么要分段 | 宽时间窗的 Adaptive 查询只统计「完整小时」，而「今天」含当前没走完的小时；直接查 30 天会出现「30 天比今天还小」这种鬼数据。改成分段累加后天然单调，也不会重复计 |
| 只算本服务 | 过滤 `clientRequestHTTPHost_like: "emby%"`（同 zone 里还有 telegram、iii 等服务，不滤会把别人的流量算进来） |
| 昨日对比 | 今日 vs 昨日，涨幅 `▲ x.x%`、跌幅 `▼ x.x%`、昨日为 0 时显示「（昨日无数据）」 |
| 播放次数对比 | `request_stats` 里今天与昨天两行的 `SUM(count)` 直接比 |
| 失败兜底 | 没绑 `CF_API_TOKEN` / `CF_ZONE_ID` 时写「缺少 CF_API_TOKEN / CF_ZONE_ID」；查询报错写「Cloudflare Analytics 查询失败」，日报其余部分照发 |

> 面板仪表盘上的「今日流量」是**整个 zone**（含 telegram 代理等其他服务），所以会比日报里的数字大，两者口径不同，不是 bug。

## 四、文件

| 文件 | 用途 |
|---|---|
| `worker.obf.js` | **部署用**：混淆主体 + 日报补丁 + 界面补丁 + 地理围栏补丁 + 播放去重补丁（约 1.84 MiB） |
| `report-patch.js` | 日报补丁源码，想改日报就改这个然后重新 build |
| `ui-patch.js` | 界面补丁：登录页覆盖层 + 面板四格漫画风 + 媒体库默认展开（只动样式与轻量 DOM，不动接口） |
| `geo-patch.js` | 地理围栏补丁：`emby.qwwp.us.ci` 仅放行 CN/TW/HK/JP/SG/US；同时承载入口级 `/api/top5-plays`（第 9 格节点排行数据源） |
| `play-patch.js` | 播放计数去重：覆盖顶层 `recordPlayHit`，同节点 10 分钟内只记一次起播（播放器一次播放会拆成十几条流/探测请求） |
| `ci-update.mjs` | CI 专用：检测上游 → 有新版才重拼（三层补丁全保留）→ 校验混淆体，供 GitHub Actions 调用 |
| `.github/workflows/upstream-sync.yml` | 定时（每 6 小时）自动检测上游、重拼、提交，可选自动部署 |
| `build-obf.mjs` | `node proxyhub/build-obf.mjs` 重新拼 `worker.obf.js`；加 `--test` 另生成 `_ph/obf-test.mjs` 供本地渲染 |
| `worker.js` | 明文 4.1.7（备用路线，`WORKER_FILE=worker.js` 可推它） |
| `deploy.mjs` | 建库 / 推代码 / 绑域名 / 设 Cron |
| `test-report.mjs` | 明文路线下的日报渲染自测 |
| `smoke.mjs` / `d1-check.mjs` / `verify.mjs` | 线上接口自检、真实 D1 SQL 自测、可达性检查 |

## 五、改日报的标准流程

```powershell
cd "D:\Tentern\Home\我和哥哥的家\哥哥的房间\工作室"

# 1. 改 proxyhub/report-patch.js（或 worker.js 里的明文版）
# 2. 重新拼混淆版 + 本地渲染验证
node proxyhub/build-obf.mjs --test
node _ph/test-obf.mjs          # 看排版，末尾会打印长度（上限 4096）

# 3. 推上线
$env:CF_API_TOKEN='<你的部署token，cfat_...>'
$env:CF_ACCOUNT_ID='e66b7eda9e3c215e23044e48230c048b'
$env:ADMIN_TOKEN='<你设的管理员密码>'
$env:DB_ID='ca9d3881-2542-483f-96b3-6c98ea8679ed'
node proxyhub/deploy.mjs --code
```

`--code` 只重推脚本；不加参数会顺手补齐 D1 / 域名 / Cron（幂等）。

## 六、日报怎么开起来

1. 打开 https://emby.qwwp.us.ci ，用 `ADMIN_TOKEN` 登录。
2. 头像 → **账户设置** → **TG 群机器人日报（独立 Bot）**。
3. 填 `Bot Token`（@BotFather 单独建一个）、`Chat ID`（`-100` 开头，@userinfobot 可查）、`发送整点`（默认 20）。
4. 勾 **启用日报** → 保存。
5. 点 **一键发送日报**：立刻用今天真实数据生成并发到群里，同时弹全文预览——最快的端到端验证。

节流：请求侧 `maybeSendTgGroupDaily` 每 120 秒最多检查一次 + `claimThrottle` 每小时一次；`app_config['tg_group_daily_sent']` 记已发日期，同日不重发。Cron 每小时兜底。

## 七、排错

| 现象 | 原因 |
|---|---|
| 日报里流量写「缺少 CF_API_TOKEN / CF_ZONE_ID」 | 绑定丢了；`node proxyhub/deploy.mjs --code` 会带着 7 个绑定一起推 |
| 日报里流量写「Cloudflare Analytics 查询失败」 | 绑进去的 token 没有 Analytics Read，或 zone id 不对 |
| 面板仪表盘流量比日报大很多 | 面板是整个 zone，日报只算 `emby*` 主机，正常 |
| 日报还是老样式（没有「流量使用量」） | 推的是 `worker.js`（明文旧版）；用默认的 `worker.obf.js` 重推 |
| 30 天那行显示 0 或报错 | 时间窗超 `4w2d` 会被 CF 拒；确认用的是 `REPORT_HOST`/窗口没被改宽 |
| 部署报 size 超限 | 免费层单脚本 3 MiB，当前 1.61 MiB，再追加大量东西前先算体积 |
| 打开是登录页但密码不对 | `ADMIN_TOKEN` 绑定丢了，重推 |
| `emby.qwwp.cc.cd` 打不开 | 本机对该域名链路被 RST，换 `emby.qwwp.us.ci` |
| 面板弹「This promise was created by a request that has since ended…」，`/api/routes`、保存节点全 500 | 上游 `ddlOnce()` 把**未完成的 Promise** 缓存在模块作用域 `ddlOnceStore`；那笔请求先结束时，后续请求再 await 它就会抛这个错，isolate 整个废掉（只能等回收）。`report-patch.js` 末尾已把 `ddlOnce` 覆盖成「只缓存已落定的结果」，不再跨请求持有 pending promise。看到这个错就重推一次换新 isolate |

## 八、上游更新怎么升（保住你自己的修改）

核心一句：**你的修改全部在独立补丁文件里（`report-patch.js` / `ui-patch.js` / `geo-patch.js` / `play-patch.js`），永远不去改混淆主体。** 所以升级 = 换主体 → 重贴四层补丁，冲突面积接近零。

- 指定上游（默认）：`MakkaPakka518/ProxyHub_Emby`，分支 `main`。取它的根目录 `worker.js`（混淆主体）与 `明文/worker.js`（读版本号）。可用 `UPSTREAM_REPO` / `UPSTREAM_BRANCH` 覆盖。
- 组装线（`build-obf.mjs` 与 `ci-update.mjs` 完全一致）：主体 → report-patch → ui-patch → geo-patch → play-patch，五段拼接，主体一个字节不动。

### 方式一：手动

```powershell
node upgrade.mjs            # 只看：上游版本、是否已一致、锚点还在不在
node upgrade.mjs --apply    # 升级：拉新版 + 体检 + 归档旧版 + 重拼（三层补丁全保留）
node upgrade.mjs --deploy   # 升级并直接推 CF
node upgrade.mjs --rollback # 回滚到上一次升级前（用 worker.obf.prev.js）
```

### 方式二：GitHub Actions 自动（推荐，已设为无人值守）

`.github/workflows/upstream-sync.yml`：**每天北京时间 21:00**（`cron: '0 13 * * *'`，UTC 13 点）跑一次，也可手动触发。有新版就同步、重贴全部补丁、提交并部署；没新版直接退出，不进构建。

| 步骤 | 说明 |
|---|---|
| 拉上游 | `ci-update.mjs` 先取上游 `明文/worker.js` 读版本号，**版本相同就结束，不拉 1.8MB 主体** |
| 判版本 | **版本号相同即视为无需升级**（不比对字节：上游 worker.js 与本地主体换行/常量字节不同，字节比对会误判） |
| 体检锚点 | `buildDailyReport` / `playerNameFromUA` / `htmlResponse` / `ddlOnce` / `export default{`；缺失或 `const/let buildDailyReport=` 直接失败、退出码 2，**不提交不部署** |
| 重拼 | 换底包（旧底包存 `src/worker.base.prev.js`）→ 跑 `node build-obf.mjs`，四层补丁（日报 / 界面 / 地理围栏＋WS 透传 / 播放去重）一起贴 |
| 产物校验 | 混淆令牌 > 500、`buildDailyReport = async function`、界面补丁、地理围栏、`__wsProxy`、播放去重（`__PLAY_WINDOW_MS`）六项都在才放行 |
| 提交 | `git add src/worker.base.js dist/worker.obf.js`（**底包和产物一起提交**，否则仓库里看不到真实主体），commit 写明上游版本 |
| 部署 | 有新版且 secrets 齐就 `node deploy.mjs --code`；缺 `CF_*` 只打 `::notice::` 跳过，产物照样进仓库 |
| 失败保护 | 任何一步失败都把底包还原成升级前的版本再退出，不会把仓库留在半坏状态 |

需在仓库 Settings 配的 secrets（仅自动部署才用到）：`CF_API_TOKEN`、`CF_ACCOUNT_ID`、`ADMIN_TOKEN`、`CF_TOKEN_BIND`、`CF_ZONE_BIND`；变量（可选）：`SCRIPT_NAME`(默认 `emby`)、`DB_NAME`、`DB_ID`、`COMPAT_DATE`、`REPORT_HOST`、`CF_DOMAIN_BIND`。

> `DB_ID` 是给窄 token 兜底的：没有 D1 权限时 `deploy.mjs` 会退回读取线上 `DB` 绑定的 id（见第九节），因此**不必为了推代码去开 D1 权限**。想显式写死就配变量 `DB_ID`。

**不会被覆盖的东西**（升级前后都安全）：

- `report-patch.js`：你的日报逻辑，独立文件。
- `ui-patch.js`：你的界面补丁（登录页 + 漫画风 + 节点卡深色判定 + 第 9 格节点排行渲染），独立文件。
- `geo-patch.js`：地理围栏 + 入口级 `/api/top5-plays`，独立文件。
- `play-patch.js`：播放计数去重（`recordPlayHit` 10 分钟窗口），独立文件。
- D1 里的数据：`routes`、`request_stats`、`visitor_logs`、`app_config`（面板里填的 TG Bot / ChatID / 整点 / 启用开关都在 `app_config`）。重推脚本不碰数据库。
- 环境变量绑定：`deploy.mjs` 每次都从 env 重新注入 7 个绑定（含 `CF_API_TOKEN`、`CF_ZONE_ID`、`REPORT_HOST`），不会因为重推消失。
- 自定义域与 Cron：`deploy.mjs` 幂等补齐，已存在就跳过。

**万一上游把日报重写了**：脚本会卡在体检那步（退出码 2），不会推一个坏版本上去。这时只需要看两件事——`buildDailyReport` 还在不在、`playerNameFromUA` 改没改名；对着报错改 `report-patch.js` 里那一处名字即可，主体仍然不用动。

## 九、token 与权限（已换成窄 token）

以前绑进 Worker 的是账号级部署 token，权限过大。现在 Worker 里绑的是专用 token：

**`emby-proxy-deploy`** · `<你的部署token，cfat_...>`（id `8d3d4c5bd073b18cf013c6f9b81dbe1b`）

| 范围 | 资源 | 权限 |
|---|---|---|
| 账户 | Account | Workers Scripts **Edit**、D1 **Edit**、Account Settings **Read** |
| 区域 | qwwp.us.ci、qwwp.cc.cd | Zone Settings **Read**、Cache Purge、DNS **Edit**、Analytics **Read**、Workers Routes **Edit** |

- 资源范围：账户 = Include 本账号；区域 = Include 只有这两个 zone。
- 这份权限是本项目的**最小可用集**：推脚本要 Workers Scripts Edit，D1 绑定要 D1 Edit，绑自定义域要 Workers Routes Edit，日报读流量要 Zone Analytics Read。
- 同一只 token 也够部署：`CF_API_TOKEN` 换成它，`deploy.mjs --code` 照常跑（已实测，etag 正常推进）。
- 旧的 `cfut_...` 大权限 token 2026-12-07 到期，到期后自然失效；想立刻停用就在面板 API Tokens 里 Delete。
- token 是明文绑进 Worker 的，**谁登录面板谁就能看到**，所以 `ADMIN_TOKEN` 就是唯一门锁，别外传。

### 2026-12-17 实测这只 token 到底能干什么

用线上绑定的 `CF_API_TOKEN` 直连 `api.cloudflare.com` 探了一遍：

| 接口 | 结果 | 含义 |
|---|---|---|
| `/accounts/{id}/workers/scripts`（读、PUT 推代码） | ✔ | 部署够用 |
| `/accounts/{id}` | ✔ | `preflightToken()` 回退探活通得过 |
| `/zones` | ✔ | 自定义域 / 路由够用 |
| `/accounts/{id}/d1/database` | **401 无权限** | 表里写的「D1 Edit」实际**拿不到** |
| `/accounts/{id}/tokens`、`/user/tokens` | 403 | 看不到 token 列表，也就查不出过期时间 |

所以别指望它建库/改表。`deploy.mjs` 已经改成：D1 接口失败就回退读取线上 `DB` 绑定的 id，继续推代码（实测通过，`D1 接口不可用，改用线上绑定 DB: ca9d3881-…`）；真要动数据库再给 token 补 **D1 Read/Edit**，或临时用 `DB_ID` 环境变量。

部署链路另加了两层保险：`/user/tokens/verify` 对 account-scoped token 会 401，已回退用 `/accounts/{id}` 探活；1.7MB 的 PUT 在跨境链路上会断，`pushCode()` 现在重试三次、每次重建 FormData（流不能复用）。

**换 token 时要同步的地方**：仓库 secret `CF_API_TOKEN`（Actions 部署用）、Worker 绑定 `CF_API_TOKEN`（面板里查用量/测速用）。两处是同一只窄 token，值一换两边都得更新；`CF_ACCOUNT_ID`、`CF_ZONE_ID`、`ADMIN_TOKEN` 不受影响。

### 重建一只够用的 token：勾这些

**Cloudflare API Token**（Custom token，Account + Zone 两段都要）

| 段 | 资源 | 权限 | 用途 |
|---|---|---|---|
| Account | Workers Scripts | **Edit** | 推脚本、读 settings/versions/deployments、开关 Workers Logs |
| Account | D1 | **Edit**（只查可 Read） | 查 `play_hits` / `request_stats`，建表迁移 |
| Account | Account Analytics | **Read** | GraphQL `workersInvocationsAdaptive`（调用量 / 异常 / 断连） |
| Account | Account Settings | **Read** | `preflightToken()` 探活 `/accounts/{id}` |
| Zone | qwwp.us.ci、qwwp.cc.cd | **Analytics Read** | 按路径/状态码拆 5xx（缺这条 GraphQL 报 `zone.analytics.read` 403） |
| Zone | 同上 | **Workers Routes Edit** | 绑自定义域 |
| Zone | 同上 | **DNS Edit** | 测速下发优选 IP、补 AAAA |
| Zone | 同上 | **Zone Settings Read** | 面板「测速与 DNS」读设置 |
| Zone | 同上 | Cache Purge（可选） | 面板里的清缓存按钮 |

**GitHub PAT**（Fine-grained，只授权 `zwzilee/ProxyHub_Emby` 一个仓库）

| 权限 | 级别 | 用途 |
|---|---|---|
| Contents | Read and write | 提交 `README` / `dist` / 底包 |
| Workflows | Read and write | 改 `.github/workflows/upstream-sync.yml`（不勾这个，改 workflow 的 push 会被拒） |
| Actions | Read and write | `workflow_dispatch` 触发 + 轮询 run 结果 |
| Secrets | Read | 检查 `CF_*` 是否配齐（只读就够，不需要写） |
| Variables | Read and write | 配 `DB_ID` / `CF_DOMAIN_BIND` 等变量 |
| Metadata | Read | 自动带上，不能去掉 |

嫌麻烦就用 classic token，勾 `repo` + `workflow` 两个 scope 即可。

## 十、界面：Emby 登录页 + 漫画面板（日夜双主题）

`ui-patch.js`（追加在混淆版本末尾、日报补丁之后）只做视觉，不动接口、不动 DOM 结构里跟数据有关的节点。三件事：

| 改动 | 作用点 | 做法 |
|---|---|---|
| 首页默认不被登录卡盖住 | `tag === "landing"` | 覆盖层 `#embyHost` 默认 `display:none`；只有点 `a[href="#enter"]`／文本「登录面板 · 管理控制台 · 进入控制台」才 `open()`（捕获阶段委托，且拦住默认跳转）；`fetch('/api/me')` 判定已登录则点击直接回面板 |
| 登录页并入同一套漫画风 | `tag === "landing"` | 注入 **Shadow DOM** 覆盖层：纸底网点 + 墨线卡片 + 6px 硬投影 + 「第 1 格」徽章 + 黄色贴纸按钮，头像方形墨框；深色走 `:host-context(.dark)`。样式关在 shadow 里，落地页原有 CSS 进不来 |
| 后台面板漫画格子（日夜双主题） | `tag === "panel"` | 网点底＋2.5px 墨线＋硬投影、「第 N 格」徽章、按钮贴纸风；颜色全走 `--cmi-*`，`.dark` 下切深纸浅墨。两列 grid（≤980px 收成单列）：1 通栏 → 2 左 / 4 右跨两行 → 3 左下 → 5 通栏 → 6 左 / 7 右（等高）→ 8 通栏 |
| 模式卡改横排 | `.mode-cards` | 三列两行，每格「图标＋计数」在左、「名称」在右、说明整行；把上游竖长条压成 56px 窄条（`order` + `flex-wrap`，`sf-toggle` 缩成不可点） |
| 「数据统计」按钮 | 顶栏 `.tb-icon-btn[onclick="openDashboard()"]` | 内容已搬进首屏，按钮 `display:none`；弹窗本体留着（控制台仍可 `openDashboard()`） |
| 弹窗内容拆成第 6–13 格 | `tag === "panel"` | `bootDash()` 先 `openDashboard()` 把图表/热力图/日志拉起来再 `closeDashboard()`，然后 `dataCards()` 按选择器把块搬进八张卡（见下表）。`move()` 里 `mode=panel` 时搬的是整块 `.chart-panel`（连标题）；搬完对每张卡 canvas 调一次 `Chart.getChart(cv).draw()`——后台标签页里 rAF 不跑，只 `render()` 的话画布会停在空白帧 |
| 已反代的媒体库默认展开 | `tag === "panel"` | 载入后调一次 `toggleNodesCollapse()`，`MutationObserver` 等异步节点渲染完再补一次；手动收起后不再撑开 |
| 卡片只占内容高度 | `tag === "panel"` | `#view-nodes{align-items:start}` + 每张数据卡 `align-self:start`。原来它们 `stretch` 到同行最高卡的高度，8/11 格内容只有 180 多像素，卡却被拉到 400 多，下半截全是空的 —— 看起来就是「统计表空这么多」 |
| 按钮统一贴纸 | `tag === "panel"` | `#view-nodes button, .tp-button, select` 一次性抹平上游两套风格（`.btn-submit` 的紫色圆角胶囊、`.purge-mini` 的拟物双阴影），统一 32px 高、12.5px 字、2px 墨线、`2px 2px 0` 硬投影；`select` 右侧留 30px 防箭头压字。之前「按钮像贴歪了」就是两种阴影叠在一起 |
| Emby 节点卡背景（每张卡各自） | 「添加 / 编辑节点」抽屉底部 `#cmiLookSec` | 6 个预设色块 + 取色器 + 背景图 URL，点「应用」按 `data-prefix` 存进 localStorage `cmi.card.<prefix>`，卡片立刻变色并弹黄色小提示；「清除」恢复纸底。`paintCards()` 每次 layout 按 prefix 重新上色，换设备就没了（纯浏览器本地） |

几个实现细节，改的时候别踩：

| 格 | 内容 | 桌面位置 | 数据来源节点 |
|---|---|---|---|
| 6 | CF 额度 + 播放来源地区 | 左 | `#cfQuotaCard`、`#cfCountryList` |
| 7 | 请求状态 + 分时曲线（同一格里并排两块） | 右 | `#cfStatusChart`、`#cfHourChart` |
| 8 | 播放趋势 | 左 | `#trendChart` |
| 9 | 节点排行 TOP5 | 右 | `#top5-simple-container` |
| 10 | 播放热力图 | 左 | `#heatmapContainer` + 标题 |
| 11 | 来源占比 | 右 | `#locationChart` |
| 12 | 客户端统计 | 通栏 | `#player-stats-container` |
| 13 | 访问日志 | 通栏 | `.table-wrapper` + 标题 |

要调顺序只改两处：`__DATA_CARDS`（格号、标题、`span`）和 CSS 里 `#view-nodes>#cmiXxxCard{grid-column:N}`；编号徽章由 `number()` 按 DOM 顺序自动重排。窄屏（≤980px）统一回落单列。

| 坑 | 说明 |
|---|---|
| 面板模板**没有** `</body>` | `HTML_UI` 结尾是 `<!-- NODE_SAVE_GLOW_END -->`，所以注入逻辑是 `</body>` → `</html>` → 直接接末尾，三级兜底 |
| 站点 CSS 变量会被 `body.dark` 覆盖 | 漫画配色全部用独立前缀 `--cmi-*`，不用 `--bg/--card` 这些站内变量名，否则 `var()` 解析到深色值 |
| 双主题 | 不再摘 `dark` 类（旧版干过）。`html[data-comic]` 与 `html[data-comic].dark` 各定义一套 `--cmi-*`，站点的 `toggleDarkMode()` 照常可用；脚本只做 `html`/`body` 的类同步 |
| 编号徽章不放在 `::before` | 卡片在 `overflow:hidden` 下会裁掉，放开 `overflow` 又会露站点的装饰层（一块黑色块）——改成 JS 往卡片最前面插一个 `<span class="cmi-num">` |
| 背景水印字 | 站点有 `.dm-layer` 的斜排装饰字，漫画风里多余，已 `display:none` |
| Shadow DOM | 登录页必须这么做：落地页有大量宽泛选择器，直接把卡片塞进 `body` 会被压成一列竖排字 |
| 头像 | 顶栏 logo 本身是上游的 `<img class="topbar-logo" src="...MAKKA_EMBY.JPG">`，所以旧版向它 `innerHTML` 插图片根本无效（这就是「头像怎么变了」）。现在直接换 `src`，原图存进 `data-cmi-orig`，加载失败自动回退 |
| 地球只剩一半 | 上游给 canvas 内联了 `width/height:min(420px,100%)`，父级又被 `max-height` 裁。补丁改成 `#geoStage3d{aspect-ratio:1/1;max-width:320px}` + `canvas{width/height:100%}` |\n| 首屏统计一直「加载中」 | 那三组胶囊只在打开「数据统计」弹窗时才拉。补丁在首页自己拉 `/api/analytics` 与 `/api/cfusage`（失败 3.2 秒重试一次），5xx／缓存命中／被拦截／带宽 都带 `title` 说明 |\n| 想整体关掉 | 注释 `ui-patch.js` 末尾那段 `htmlResponse = ...`，重新 `node proxyhub/build-obf.mjs` 再推 |

---


## 十一A、日报机器人（TG 群日报）在哪设

- 顶栏那架纸飞机（#tgEntryBtn，title「TG 签到」）是**签到面板**，不是日报设置。
- 真正的日报设置：**设置 → 第一张卡「数据日报机器人」**（#cmiTgCard）：启用开关 / 发送时间（0–23，北京时间）/ Chat ID / Bot Token / 保存 / 立即发送日报 / 发送测试消息。
- 写库走 POST /api/account，注意后端把日报配置**嵌在 notify 对象里**（data.notify.tgGroupEnabled / tgGroupChatId / tgGroupHour / tgGroupBotToken）；平铺传会被当成改密码，报「密码至少 4 位」。
- Bot Token 传 ******** 表示保留原值。
- chat not found = 没给 bot 发过 /start（私聊），或者没把它拉进群。
- 上游的账户设置弹窗（#accountModal）在本项目里保持隐藏：打开它会卡死渲染（实测），账号/通知内容都已并进设置页。

## 十一、手机 App（保号提醒）

配套 APK：`proxyhub/app/EmbyProxyApp_cf-normal_v1.0.3.apk`（361,432 B，取自上游 `release/`，签名 `META-INF/EMBY.RSA`，包名 `com.makkapakka.embyproxy`）。

1. 手机允许「安装未知来源应用」，装这个 APK。
2. 打开后填面板地址 `https://emby.qwwp.us.ci`，密钥是 `ADMIN_TOKEN`。
3. 默认地址是空的（不预置任何面板地址）。

**注意**：这个 App 会调 `/api/login`、`/api/routes`、`/api/config`、`/api/watch/status`、`/api/keepalive/{status,run,notices,streamtest}`、`/api/test-notify`。当前面板 4.1.7（明文/混淆两份都 grep 过）**没有 keepalive 那组接口**，所以登录和节点列表能用，保号提醒那部分会 404。要用全功能，需要给 Worker 补一个兼容层。

---

## 十二、2026-12-08 这轮改了什么

| 改动 | 文件 | 说明 |
|---|---|---|
| 近 7 天流量漏算昨天 | `report-patch.js` | 时间窗第二段误用 `add(sToday, s2_6)`，昨天整天被跳过；改为 `add(add(sToday, sYday), s2_6)` |
| GraphQL 被限流（`Rate limited`） | `report-patch.js` | 包一层 `fetch`，只拦 `/client/v4/graphql`，5 分钟内同 query 走内存缓存；只缓存 200 且响应里不含 `errors` 的 |
| TG 日报只能发一个群 | `report-patch.js` | `__tgTargets()` 按 `/[\s,;，；|]+/` 拆多目标，支持 `-100…:话题id`、`@频道`、`t.me/c/…/话题id` 链接；覆盖 `sendTgGroup()` 逐个发并带 `message_thread_id`，话题不在时自动降级发到群主目录 |
| 卡片外观设置从来没生效 | `ui-patch.js` | 上游节点卡既没有 `data-prefix` 也没有 `.card-prefix`，`paintCards()` 取到空前缀去读空 key；新增 `cardPrefixOf()`，从 `[data-bw]` / `input.node-cb[value]` / `.card-prefix` 兜底拿前缀 |
| 节点卡统一背景 | `ui-patch.js` | `.emby-card` 用奶白纱 + 固定图 `url("https://img.ixxxi.cc.cd/file/dc/XqdeWRA8.webp")`，`background-size:cover,cover`；为了让纱上文字看得见，卡片内 `span` 的 `#fff` 改成 `var(--cmi-text)` |
| 一个面板步骤失败就整页空白 | `ui-patch.js` | `layout()` 原来整串套一个 try，`mergeAccount()` 一挂，后面 `bootDash()` / `dataCards()` / `stats` 全不执行（表现就是「首屏统计卡不见了」）；改成逐步 `try` + `console.warn('[cmi] step failed:', …)` |

上线后面板上那三个错，真实原因分别是：

| 面板报错 | 真正原因 | 处理 |
|---|---|---|
| `清理失败: [{"code":10000,"message":"Authentication error"}]`、节点卡「获取异常」 | `CF_API_TOKEN` 这只 token 被 CF 判死；连续认证失败后触发 `10502 Too many authentication failures`，熔断期内所有请求都回 10000 | 换有效 token：`CF_TOKEN=… CF_TOKEN_OVERRIDE=… node cf-deploy.js`（重推脚本时替换绑定） |
| 「CF 请求 今天 0 次」 | `emby.qwwp.us.ci` 是**灰云** CNAME → `saas.sin.fan`（`proxied:false`），Zone 级统计对这个 host 天然是 0 | 要真实流量得用账号级 Workers 指标，或改橙云（会失去优选 IP 的意义） |
| 卡片背景图不显示 | 图床对非浏览器请求直接 RST | 换支持直链的图床（`http://` 地址在 https 页面会被浏览器拦，补丁会弹提示） |

> 改绑定时 `PUT /accounts/{id}/workers/scripts/{name}/settings` 会返回 `405 Method not allowed for this authentication scheme`。可行做法是**重新上传整份脚本**，用 multipart 在 metadata 里带全部 bindings（`cf-deploy.js` 就这么干，它还支持 `CF_TOKEN_OVERRIDE` 顺手换掉 `CF_API_TOKEN`）。

### 地理围栏：emby 只对中国 / 台湾 / 香港 / 日本 / 新加坡 / 美国开放

只作用于 `emby.qwwp.us.ci`，**其他子域（`abc.qwwp.us.ci` 之类）完全不受影响**；命中黑名单地区返回一个 403 提示页。

没走 WAF（那只 token 没有 `Zone.WAF` 权限，`/zones/{zid}/rulesets` 与 `/firewall/rules` 全是 403），而是在 Worker 入口包了一层：

| 步骤 | 做法 |
|---|---|
| 1 | `build-obf.mjs` 把主体里唯一的 `export default{` 换成 `const __phUpstream={`（替换前后都会校验处数与形态，不成立直接抛错） |
| 2 | `geo-patch.js` 末尾 `export default Object.assign({}, __phUpstream, { fetch })`，只包 `fetch`，`scheduled` 等成员原样保留 |
| 3 | `fetch` 里检查 `http.host` 是否 `emby.qwwp.us.ci` / `emby.qwwp.us.ci:443`，是则看 `request.cf.country`，不在 `__GEO_ALLOW` 就返回 403 页 |

- 改白名单：改 `geo-patch.js` 里的 `__GEO_ALLOW` → `node build-obf.mjs` → 部署。
- 撤掉：删 `build-obf.mjs` 里对 `geo-patch.js` 的拼接和 `__phUpstream` 那一步替换。
- 坑：导出用 `Object.create(null)` 会被 CF 拒（`10021 Exported value's prototype chain does not end in Object`），必须用普通对象。
- 取不到 `request.cf.country` 时一律放行，避免把正常访问挡了。

## 十三、2026-12-17 这轮改了什么

### WebSocket 透传（以前一播放就一堆失败请求）

上游主体把 `Upgrade: websocket` 的请求也交给 `new Response(finalResponse.body, …)` 重新包，101 一旦被包就抛错 → Worker 回 500，播放器以为断了、反复重连，面板上就是一串看似"高频"的失败请求。

`geo-patch.js` 里补的 `__wsProxy` 挡在前面：

| 步骤 | 做法 |
|---|---|
| 1 | `__wsRoutes(env)` 读 D1 `routes`，`__wsMatch(rows, pathname)` 按节点前缀最长匹配认出入站请求属于哪个反代节点 |
| 2 | 认不出就直接返回 `null`，交回主体 —— 普通请求一条都不吞 |
| 3 | 认出且 `upgrade: websocket` 时，`fetch(new Request(target, request))`：`Upgrade` / `Connection` / `Sec-WebSocket-*` 原样带过上游 |
| 4 | **直接返回 `resp`**（不重建 Response），保住 `resp.webSocket` 与 101；上游报错才回 502 |

核验：线上脚本里 `__wsProxy`、`webSocket`、`101` 都在（4.1.16，1,923,828 字符）。

### 计数口径：面板上的数字不是"请求数"

| 表 | 键 | 含义 |
|---|---|---|
| `play_hits` | `(prefix, day, hour)` + `cnt` | `recordPlayHit()` 在**反代路径命中真实播放**（stream 拉流 / `POST PlaybackInfo`）时 +1，所以一次起播会被拆成若干次拉流命中 |
| `proxy_hits` | `(ip, path)` + `times` | 同 IP 同 path 合并累加，`COUNT(*)` 是行数、不是请求数，`SUM(times)` 才是 |

面板「今日 13 次」= emos 前缀当天被记了 13 次拉流命中，**不是播了 13 次、也不是 13 个 HTTP 请求**。真要做"一次播放只算一次"，得在 `recordPlayHit` 里按 `(ip, prefix)` 加个时间窗去重。

### CI 无人值守 + 部署加固

- `.github/workflows/upstream-sync.yml`：每天 **北京时间 21:00** 检查一次；有新版才重拼、提交（底包＋产物）、部署；无新版直接退出。细节见第八节「方式二」。
- `ci-update.mjs`：与 `build-obf.mjs` 共用同一条组装线，不再自拼补丁；失败自动还原底包。
- `deploy.mjs`：D1 接口 401 时回退读线上 `DB` 绑定（窄 token 也能推代码）；`/user/tokens/verify` 401 时回退 `/accounts/{id}` 探活；1.7MB PUT 失败重试三次。
- `README` 同步了版本号、体积、CI 时间表、token 实测权限。
