# ProxyHub_Emby（二改版）

在 [MakkaPakka518/ProxyHub_Emby](https://github.com/MakkaPakka518/ProxyHub_Emby) **v4.1.4** 基础上做的二改，主线只有三件事：

1. **部署形态换成上游的混淆版**（根 `worker.js`，1,676,766 字节那份），不碰正文，所有改动都在文件末尾追加同名覆盖；
2. **日报重做**：加上「今日 / 近 7 天 / 近 15 天 / 近 30 天」的流量使用量（GB），今日与昨日对比带涨跌幅；
3. **界面重做**：登录页换成独立设计的卡片页，后台面板做成不规则四格漫画风，3D 访问者地图直接嵌进面板。

> 上游没有在仓库里放 LICENSE 文件，本项目仅作二改留档，授权状况以上游为准；请自行判断使用范围。

---

## 一、和上游的区别

| 项目 | 上游 v4.1.4 | 本项目 |
| --- | --- | --- |
| 部署文件 | `worker.js`（混淆）/ `明文/worker.js` | `dist/worker.obf.js`（混淆主体 + 两个补丁） |
| 日报内容 | 播放次数 / 节点 / 播放器 / 地区 | 上述 + **流量 GB（今日·7 天·15 天·30 天）+ 今日 vs 昨日涨跌幅** |
| 登录页 | 站内弹窗 `#lm` | 独立登录页：纯色深底 + 居中卡片 + 绿色主按钮（Emby 风格，Shadow DOM 隔离） |
| 面板风格 | 上游默认 UI | 不规则漫画格子：网点底、墨线硬投影、编号徽章，**日/夜双主题都适配** |
| 访问者 3D 地图 | 在「数据统计」弹窗里 | 首屏右侧常驻（正方形画布，不裁切）；流量/请求胶囊搬到首屏「流量与请求」格 |
| 设置入口 | 点头像开「账户设置」弹窗 + 「控制面板」页 | **合并成一处**：点头像直接进「控制面板」，账户/头像并入该页首卡 |
| 部署脚本 | 无 | `deploy.mjs`（推脚本/建 D1/绑域/绑 cron）、`upgrade.mjs`（跟上游升级）、`build-obf.mjs`（重拼） |

改动不落在混淆正文里：`report-patch.js` 和 `ui-patch.js` 追加在文件末尾，用**同名赋值**覆盖 `buildDailyReport()` 与 `htmlResponse()`（这两个在上游混淆版里始终是模块顶层的函数声明，可被重新赋值）。

---

## 二、文件结构

```
dist/worker.obf.js     部署用单文件（混淆主体 + 日报补丁 + 界面补丁，1.7 MiB）
src/worker.base.js     上游混淆主体原样（打补丁的底座，升级时替换这个）
report-patch.js        日报补丁（buildDailyReport 全量重写）
ui-patch.js            界面补丁（登录页 + 漫画面板 + 地图格子 + 设置合并）
build-obf.mjs          拼装：src/worker.base.js + 两个补丁 → dist/worker.obf.js
deploy.mjs             部署：推脚本 / 建 D1 / 绑自定义域 / 绑 cron
upgrade.mjs            跟上游升级：拉新版 → 锚点体检 → 重拼 → 可选部署
```

运行环境：Node 18+（用到 `fetch`、`import.meta.dirname`，建议 Node 20/22）。

---

## 三、快速开始

### 1. 准备 Cloudflare 侧的东西

- 一个 Workers 可用的账号，和一个已验证的**自定义域名**（Workers 的 `*.workers.dev` 在国内经常不通，建议直接绑自定义域）。
- 一个 API Token（至少需要）：
  - 账户级：Workers Scripts:Edit、D1:Edit
  - 区域级（你的 zone）：Workers Routes:Edit、Zone Settings:Read
- 一个 D1 数据库（`deploy.mjs` 会自动建，也可以自己建）。

### 2. 用脚本一键部署（推荐）

```powershell
$env:CF_API_TOKEN='你的 token'
$env:CF_ACCOUNT_ID='你的 account id'
$env:ADMIN_TOKEN='自己定一个后台密码，登录用'
$env:SCRIPT_NAME='emby-proxy'          # Worker 名字，默认 emby-proxy
$env:DB_NAME='emby_proxy_db'           # D1 名字，默认 emby_proxy_db
$env:HOSTS='emby.你的域名.com'          # 要绑的自定义域，多个用逗号
node deploy.mjs
```

脚本会：建 D1（已存在就复用）→ 推 `dist/worker.obf.js` → 绑自定义域 → 绑 `0 * * * *` 的 cron。之后只改代码重推，加 `--code`：

```powershell
node deploy.mjs --code
```

### 3. 手工部署（不想用脚本）

1. Cloudflare 控制台 → Workers & Pages → 新建 Worker → 把 `dist/worker.obf.js` 的内容整体粘进去（或在本地 `wrangler deploy dist/worker.obf.js --name emby-proxy`）。
2. 绑定 D1：变量名 `DB`。
3. 添加变量：`ADMIN_TOKEN`（后台密码，必填）。
4. 想用流量统计就再加：`CF_ACCOUNT_ID`、`CF_API_TOKEN`（要有 Zone Analytics:Read）、`CF_ZONE_ID`、`REPORT_HOST`（统计哪个子域，默认 `emby`）。
5. Settings → Triggers 加 cron `0 * * * *`（日报与巡检靠它）。
6. Settings → Domains & Routes 绑自定义域。

### 4. 第一次登录

浏览器打开你的域名 → 输入 `ADMIN_TOKEN` 里的密码 → 进面板。

登录页是独立设计的：左边标题 + 收藏夹示意卡，右边白卡（头像、密码、登录有效期、紫色登录按钮）。有效期下拉选 1 天 / 7 天 / 30 天，决定 cookie 寿命。

---

## 四、日报怎么配

日报走 Telegram 群，配置存在 D1 的 `app_config` 表，键名 `tg_group_settings`：

```json
{ "enabled": true, "botToken": "123456:ABC...", "chatId": "-1001234567890", "hour": 9 }
```

- `hour` 是发送小时（0–23，按 Worker 运行的 UTC 时区算，注意换算）。
- cron 每小时跑一次，命中 `hour` 才发；发过当天就记在 `tg_group_daily_sent`，同一日期不会重复发。
- 手动试：面板里点「发送日报」/ 直接请求 `POST /api/tg-group-send-report`（带登录 cookie）。
- Bot 要先把机器人拉进群并给发言权限；`chatId` 用负数群 ID。

**日报长这样**（本次重做的部分加粗）：

```
🎬 ProxyHub 日报 · 11-30 周一

📈 今日概览
播放 1,284 次（昨日 1,102，+16.5%）
活跃节点 6 / 共 9 · 独立访客 312

💾 流量使用量
今日 23.46 GB（昨日 21.02，+11.6%）
近 7 天 158.3 GB · 近 15 天 341.7 GB · 近 30 天 702.9 GB

🔥 节点 TOP10
1. 主线路 · 612 次（47.7%）
...

📺 播放器 TOP5
🌍 地区 TOP5
```

流量数字来自 Cloudflare GraphQL（`httpRequestsAdaptiveGroups`），按 `REPORT_HOST` 前缀过滤，只统计你的子域。窗口按「今天（含当前小时）+ 昨天 + 第 2–6 天 + 第 7–14 天 + 第 15–29 天」五段累加，这样 7/15/30 天一定单调递增（直接查 30 天会漏掉当天未走完的小时）。

---

## 五、界面改了什么

| 位置 | 变化 |
| --- | --- |
| 登录页 | 独立覆盖层，Shadow DOM 隔离，与面板同一套四格漫画风：纸底网点、墨线卡片 + 硬投影、「第 1 格」徽章、黄色贴纸按钮；深色下自动切深纸浅墨。头像在 `ui-patch.js` 顶部 `__AVATAR`，登录失败原地回显 |
| 面板布局 | 两列 grid：第 1 格通栏；左侧「模式选择」（**三列两行的横排卡**）+「流量与请求」，右侧「访问者分布」跨两行；媒体库整行。左列卡片 `align-self:stretch`，不会在右侧地图更高时留下空洞 |
| 主题 | 颜色全部走 `--cmi-*`：`html[data-comic]` 是纸白墨线，`html[data-comic].dark` 是深纸浅墨。站点的 `toggleDarkMode()` 照常可用，不用改脚本 |
| 地图 | 画布容器 `aspect-ratio:1/1` + `max-width:320px`，`width/height:100%` 覆盖内联尺寸，地球不再被裁成半个 |
| 流量统计 | 「数据统计」弹窗**整个搬进首屏**：三组胶囊在第 3 格，额度条 / 状态码圆环 / 分时趋势 / 来源地区 / 并发趋势 / 来源占比 / 播放热力图 / 最新播放记录在第 5 格「数据统计」卡。页面自己拉 `/api/analytics`、`/api/cfusage`、`/api/heatmap`（带 3.2 秒重试）；5xx / 缓存命中 / 被拦截 / 带宽 胶囊带 `title` 说明 |
| 头像 | 顶栏 logo 本身是上游的 `<img class="topbar-logo">`，直接换 `src` 并留 `data-cmi-orig` 回退，加载失败回到原图 |
| 设置 | 头像点击不再弹「账户设置」，直接进「控制面板」；原账户弹窗里的面板（改密码 / 用户管理 / 子管理员 / Token / 申请记录 / 通知）并进该页首卡 |
| 媒体库 | 载入后自动展开（异步渲染完再补一次）；手动收起后不会自己弹开 |

想整套关掉：注释 `ui-patch.js` 末尾那段 `htmlResponse = ...`，重跑 `node build-obf.mjs` 再部署。

---

## 六、改完怎么发

```powershell
node build-obf.mjs        # src/worker.base.js + 两个补丁 → dist/worker.obf.js
node deploy.mjs --code    # 推上去
```

`build-obf.mjs` 会先做锚点体检：`function htmlResponse(`、`async function buildDailyReport(`、文件结尾是 `}`、没有同名导出。任一不满足直接报错——说明上游重构了，需要先看补丁。

---

## 七、跟上游升级

```powershell
node upgrade.mjs             # 只检查：上游最新版 vs 你线上版本，锚点是否还对得上
node upgrade.mjs --apply     # 拉新版 → 体检 → 重拼（旧成品留 dist/worker.obf.prev.js）
node upgrade.mjs --deploy    # 上面全做，再推上去
node upgrade.mjs --rollback  # 用 prev 回滚并重推
```

上游原文会按版本 + 时间戳归档到 `upstream/`，出问题能回查。

---

## 八、常见问题

| 现象 | 原因 / 处理 |
| --- | --- |
| 打开是空白页 / 500 | 绑定缺 `DB` 或 `ADMIN_TOKEN`；看 Workers 日志的 `Error` 行 |
| 登录一直转圈 | `ADMIN_TOKEN` 没绑上，或 cookie 被浏览器拦（换无痕窗口试） |
| 日报没发 | `tg_group_settings.enabled` 不是 true、`hour` 与你以为的时区差 8 小时、Bot 不在群里、cron 没绑 |
| 流量显示「缺少变量」 | 没配 `CF_API_TOKEN` + `CF_ZONE_ID`；token 要有 Zone Analytics:Read |
| 流量数字偏小 | 只统计 `REPORT_HOST` 前缀的 host；改了子域要同步 `REPORT_HOST` |
| 3D 地图空白 | 该 host 近 7 天没有访客数据（新站正常），有数据后自动出图 |
| 面板样式没生效 | 部署的不是 `dist/worker.obf.js`，或 `ui-patch.js` 的锚点体检没过 |
| `deploy.mjs` 结束报 exit code 1 | 脚本末尾的退出码习惯，看输出的 etag 变了就是成功 |

---

## 九、致谢

- 原项目：[MakkaPakka518/ProxyHub_Emby](https://github.com/MakkaPakka518/ProxyHub_Emby)（含 Emby Doctor、节点模式切换等完整功能）
- 本项目只做部署形态、日报与界面的二改，业务逻辑仍归上游。
