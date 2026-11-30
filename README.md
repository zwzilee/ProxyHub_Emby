# ProxyHub_Emby 閮ㄧ讲涓庢棩鎶ヨ鏄庯紙娣锋穯鐗堬級

鏇存柊鏃堕棿锛?026-11-30 路 閮ㄧ讲鐨勬槸**娣锋穯鐗?*锛堝畼鏂规牴鐩綍 `worker.js` 鍘熸牱锛屼粎鏈熬杩藉姞鏃ユ姤琛ヤ竵锛?

## 涓€銆佺嚎涓婄幇鐘?

| 椤?| 鍊?|
|---|---|
| Worker 鍚?| `emby-proxy` |
| 鑴氭湰浣撶Н | 1,696,228 B 鈮?1.62 MiB锛堝厤璐瑰眰涓婇檺 3 MiB锛?|
| D1 鏁版嵁搴?| `emby_proxy_db` 路 `ca9d3881-2542-483f-96b3-6c98ea8679ed` |
| 涓诲叆鍙?| https://emby.qwwp.us.ci |
| 澶囩敤鍏ュ彛 | https://emby.qwwp.cc.cd |
| 绠＄悊鍛樺瘑鐮?| `ADMIN_TOKEN` = `<你的 ADMIN_TOKEN>` |
| 缁戝畾 | `DB`(D1) 路 `ADMIN_TOKEN` 路 `CF_ACCOUNT_ID` 路 `CF_WORKER_NAME` 路 `CF_API_TOKEN` 路 `CF_ZONE_ID` 路 `REPORT_HOST`(榛樿 `emby`) |
| Cron | `0 * * * *` |
| 鍏煎鏃ユ湡 | 2026-11-01 |
| 鐗堟湰 | 4.1.4锛堟贩娣嗙増鍐呭涓?`鏄庢枃/worker.js` 鍚屼竴浠戒唬鐮侊級 |

> 鏈満瀵?`*.qwwp.cc.cd` 鏈夐摼璺?RST锛屾棩甯哥敤 `emby.qwwp.us.ci`銆?

## 浜屻€佷负浠€涔堣銆岃拷鍔犺ˉ涓併€嶈€屼笉鏄敼娣锋穯浠ｇ爜

娣锋穯鐗堥噷鎵€鏈夊瓧绗︿覆閮借繘浜?`_0x` 瀛楀吀琛紝鐩存帴鏀规枃瀛楃瓑浜庢敼缂栫爜鍚庣殑琛紝鍑犱箮涓嶅彲鑳芥敼瀵癸紱浣嗘贩娣嗗櫒**娌℃湁閲嶅懡鍚嶉《灞傚嚱鏁?*锛坄buildDailyReport`銆乣playerNameFromUA`銆乣sendTgGroup` 閮借繕鍦級銆?

浜庢槸鍋氭硶鏄細`worker.obf.js` = 娣锋穯涓讳綋锛堜竴涓瓧鑺傛病鍔級+ 鏂囦欢鏈熬涓€娈垫槑鏂囪ˉ涓併€傝ˉ涓侀噷鐢ㄥ悓鍚嶈祴鍊兼浛鎹㈠疄鐜帮細

```js
buildDailyReport = async function (env) { /* 鏂版棩鎶ュ叏鏂?*/ };
```

`async function buildDailyReport(env)` 鏄ā鍧楅《灞傜殑鍑芥暟澹版槑锛屽睘浜庡彲閲嶆柊璧嬪€肩殑缁戝畾锛涗笂娓告墍鏈夎皟鐢ㄧ偣锛坄maybeSendTgGroupDaily`銆乣POST /api/tg-group-send-report`锛夎嚜鍔ㄨ蛋鏂板疄鐜帮紝娣锋穯閮ㄥ垎涓嶅彈褰卞搷锛屼篃涓嶄緷璧栦换浣曡鍘嬬缉鐨勫眬閮ㄥ彉閲忓悕銆?

琛ヤ竵閲屽敮涓€澶嶇敤鐨勫唴閮ㄥ嚱鏁版槸 `playerNameFromUA(ua)`锛堣В鏋愬鎴风 UA 鈫?鎾斁鍣ㄥ悕锛夛紝鍏朵綑 SQL銆佹牸寮忓寲銆丆loudflare 鏌ヨ鍏ㄩ儴鑷甫銆?

## 涓夈€佹棩鎶ョ幇鍦ㄩ暱杩欐牱

鐪熷疄娓叉煋锛堟湰鍦?`node:sqlite` 鐏屾暟鎹?+ 鐪熷疄 Cloudflare API 鏌ユ祦閲忥級锛?

```
馃幀 Emby 鍙嶄唬 路 浠婃棩鏃ユ姤
馃搮 2026-11-30 鍛ㄤ竴锛堝寳浜椂闂达級

馃搱 浠婃棩姒傝
路 鎾斁鎬绘鏁帮細5,381 娆°€€鏄ㄦ棩 3,767 娆°€€鈻?42.8%
路 娲昏穬鑺傜偣锛? / 5 涓?
路 鐙珛璁垮锛?67 浜猴紙璇锋眰 299 娆★級
路 浜哄潎鎾斁锛?2.2 娆?

馃捑 娴侀噺浣跨敤閲?
路 浠婃棩锛?.67 GB銆€鏄ㄦ棩 0.52 GB銆€鈻?28.8%
路 杩?7 澶╋細4.13 GB
路 杩?15 澶╋細8.60 GB
路 杩?30 澶╋細15.42 GB

馃敟 鑺傜偣鎾斁 TOP10
1. 瀹堕噷涓诲簱  4,120 娆?路 76.6%
2. NAS 澶囦唤  980 娆?路 18.2%

馃摵 鎾斁鍣?TOP5
1. Emby  120 娆?路 40.1%
2. Infuse  110 娆?路 36.8%

馃實 鍦板尯 TOP5
1. 鍖椾含 鈻扳柊鈻扳柊鈻扳柊鈻扳柊鈻扳柊 90 娆?路 30.1%
2. 骞夸笢 鈻扳柊鈻扳柊鈻扳柊鈻扳柊鈻扳柊 90 娆?路 30.1%
3. 缇庡浗 鈻扳柊鈻扳柊鈻扳柊鈻扳柊鈻扳柊 89 娆?路 29.8%

鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€
鍙ｅ緞锛氭挱鏀句笌璁垮鍙栬嚜鏈潰鏉挎暟鎹簱锛涙祦閲忎负 Cloudflare 杈圭紭鍝嶅簲瀛楄妭锛屾寜鍖椾含鏃堕棿鏁存棩鍒囧垎銆佸惈浠婃棩瀹炴椂锛涗笉瓒?1 GB 鑷姩鐢?MB/KB 鏄剧ず銆?
```

锛堜笂闈㈡祦閲忔暟瀛楁槸涓轰簡鐪嬫竻鏍煎紡缂栫殑绀烘剰鍊硷紱瀹為檯鍊间互绾夸笂涓哄噯銆傦級

### 浣跨敤閲忔€庝箞绠楃殑

| 椤?| 鍋氭硶 |
|---|---|
| 鏁版嵁婧?| Cloudflare GraphQL `httpRequestsAdaptiveGroups.sum.edgeResponseBytes`锛堣竟缂樺搷搴斿瓧鑺?= 鐪熷疄鍑虹綉娴侀噺锛?|
| 鏃堕棿绐?| 浠婂ぉ 0 鐐硅嚦浠娿€佹槰澶╂暣鏃ャ€佺 2~6 澶┿€佺 7~14 澶┿€佺 15~29 澶╋紝浜旀**浜掍笉閲嶅彔**鍐嶇疮鍔犳垚 7 / 15 / 30 澶?|
| 涓轰粈涔堣鍒嗘 | 瀹芥椂闂寸獥鐨?Adaptive 鏌ヨ鍙粺璁°€屽畬鏁村皬鏃躲€嶏紝鑰屻€屼粖澶┿€嶅惈褰撳墠娌¤蛋瀹岀殑灏忔椂锛涚洿鎺ユ煡 30 澶╀細鍑虹幇銆?0 澶╂瘮浠婂ぉ杩樺皬銆嶈繖绉嶉鏁版嵁銆傛敼鎴愬垎娈电疮鍔犲悗澶╃劧鍗曡皟锛屼篃涓嶄細閲嶅璁?|
| 鍙畻鏈湇鍔?| 杩囨护 `clientRequestHTTPHost_like: "emby%"`锛堝悓 zone 閲岃繕鏈?telegram銆乮ii 绛夋湇鍔★紝涓嶆护浼氭妸鍒汉鐨勬祦閲忕畻杩涙潵锛?|
| 鏄ㄦ棩瀵规瘮 | 浠婃棩 vs 鏄ㄦ棩锛屾定骞?`鈻?x.x%`銆佽穼骞?`鈻?x.x%`銆佹槰鏃ヤ负 0 鏃舵樉绀恒€岋紙鏄ㄦ棩鏃犳暟鎹級銆?|
| 鎾斁娆℃暟瀵规瘮 | `request_stats` 閲屼粖澶╀笌鏄ㄥぉ涓よ鐨?`SUM(count)` 鐩存帴姣?|
| 澶辫触鍏滃簳 | 娌＄粦 `CF_API_TOKEN` / `CF_ZONE_ID` 鏃跺啓銆岀己灏?CF_API_TOKEN / CF_ZONE_ID銆嶏紱鏌ヨ鎶ラ敊鍐欍€孋loudflare Analytics 鏌ヨ澶辫触銆嶏紝鏃ユ姤鍏朵綑閮ㄥ垎鐓у彂 |

> 闈㈡澘浠〃鐩樹笂鐨勩€屼粖鏃ユ祦閲忋€嶆槸**鏁翠釜 zone**锛堝惈 telegram 浠ｇ悊绛夊叾浠栨湇鍔★級锛屾墍浠ヤ細姣旀棩鎶ラ噷鐨勬暟瀛楀ぇ锛屼袱鑰呭彛寰勪笉鍚岋紝涓嶆槸 bug銆?

## 鍥涖€佹枃浠?

| 鏂囦欢 | 鐢ㄩ€?|
|---|---|
| `worker.obf.js` | **閮ㄧ讲鐢?*锛氭贩娣嗕富浣?+ 鏃ユ姤琛ヤ竵 + UI 琛ヤ竵锛?.62 MiB锛?|
| `report-patch.js` | 鏃ユ姤琛ヤ竵婧愮爜锛屾兂鏀规棩鎶ュ氨鏀硅繖涓劧鍚庨噸鏂?build |
| `ui-patch.js` | 鐣岄潰琛ヤ竵锛氱櫥褰曢〉瑕嗙洊灞?+ 闈㈡澘鍥涙牸婕敾椋?+ 濯掍綋搴撻粯璁ゅ睍寮€锛堝彧鍔ㄦ牱寮忎笌杞婚噺 DOM锛屼笉鍔ㄦ帴鍙ｏ級 |
| `build-obf.mjs` | `node proxyhub/build-obf.mjs` 閲嶆柊鎷?`worker.obf.js`锛涘姞 `--test` 鍙︾敓鎴?`_ph/obf-test.mjs` 渚涙湰鍦版覆鏌?|
| `worker.js` | 鏄庢枃 4.1.4锛堝鐢ㄨ矾绾匡紝`WORKER_FILE=worker.js` 鍙帹瀹冿級 |
| `deploy.mjs` | 寤哄簱 / 鎺ㄤ唬鐮?/ 缁戝煙鍚?/ 璁?Cron |
| `test-report.mjs` | 鏄庢枃璺嚎涓嬬殑鏃ユ姤娓叉煋鑷祴 |
| `smoke.mjs` / `d1-check.mjs` / `verify.mjs` | 绾夸笂鎺ュ彛鑷銆佺湡瀹?D1 SQL 鑷祴銆佸彲杈炬€ф鏌?|

## 浜斻€佹敼鏃ユ姤鐨勬爣鍑嗘祦绋?

```powershell
cd "D:\Tentern\Home\鎴戝拰鍝ュ摜鐨勫\鍝ュ摜鐨勬埧闂碶宸ヤ綔瀹?

# 1. 鏀?proxyhub/report-patch.js锛堟垨 worker.js 閲岀殑鏄庢枃鐗堬級
# 2. 閲嶆柊鎷兼贩娣嗙増 + 鏈湴娓叉煋楠岃瘉
node proxyhub/build-obf.mjs --test
node _ph/test-obf.mjs          # 鐪嬫帓鐗堬紝鏈熬浼氭墦鍗伴暱搴︼紙涓婇檺 4096锛?

# 3. 鎺ㄤ笂绾?
$env:CF_API_TOKEN='<你的 Cloudflare API Token>'
$env:CF_ACCOUNT_ID='e66b7eda9e3c215e23044e48230c048b'
$env:ADMIN_TOKEN='<你的 ADMIN_TOKEN>'
$env:DB_ID='ca9d3881-2542-483f-96b3-6c98ea8679ed'
node proxyhub/deploy.mjs --code
```

`--code` 鍙噸鎺ㄨ剼鏈紱涓嶅姞鍙傛暟浼氶『鎵嬭ˉ榻?D1 / 鍩熷悕 / Cron锛堝箓绛夛級銆?

## 鍏€佹棩鎶ユ€庝箞寮€璧锋潵

1. 鎵撳紑 https://emby.qwwp.us.ci 锛岀敤 `ADMIN_TOKEN` 鐧诲綍銆?
2. 澶村儚 鈫?**璐︽埛璁剧疆** 鈫?**TG 缇ゆ満鍣ㄤ汉鏃ユ姤锛堢嫭绔?Bot锛?*銆?
3. 濉?`Bot Token`锛園BotFather 鍗曠嫭寤轰竴涓級銆乣Chat ID`锛坄-100` 寮€澶达紝@userinfobot 鍙煡锛夈€乣鍙戦€佹暣鐐筦锛堥粯璁?20锛夈€?
4. 鍕?**鍚敤鏃ユ姤** 鈫?淇濆瓨銆?
5. 鐐?**涓€閿彂閫佹棩鎶?*锛氱珛鍒荤敤浠婂ぉ鐪熷疄鏁版嵁鐢熸垚骞跺彂鍒扮兢閲岋紝鍚屾椂寮瑰叏鏂囬瑙堚€斺€旀渶蹇殑绔埌绔獙璇併€?

鑺傛祦锛氳姹備晶 `maybeSendTgGroupDaily` 姣?120 绉掓渶澶氭鏌ヤ竴娆?+ `claimThrottle` 姣忓皬鏃朵竴娆★紱`app_config['tg_group_daily_sent']` 璁板凡鍙戞棩鏈燂紝鍚屾棩涓嶉噸鍙戙€侰ron 姣忓皬鏃跺厹搴曘€?

## 涓冦€佹帓閿?

| 鐜拌薄 | 鍘熷洜 |
|---|---|
| 鏃ユ姤閲屾祦閲忓啓銆岀己灏?CF_API_TOKEN / CF_ZONE_ID銆?| 缁戝畾涓簡锛沗node proxyhub/deploy.mjs --code` 浼氬甫鐫€ 7 涓粦瀹氫竴璧锋帹 |
| 鏃ユ姤閲屾祦閲忓啓銆孋loudflare Analytics 鏌ヨ澶辫触銆?| 缁戣繘鍘荤殑 token 娌℃湁 Analytics Read锛屾垨 zone id 涓嶅 |
| 闈㈡澘浠〃鐩樻祦閲忔瘮鏃ユ姤澶у緢澶?| 闈㈡澘鏄暣涓?zone锛屾棩鎶ュ彧绠?`emby*` 涓绘満锛屾甯?|
| 鏃ユ姤杩樻槸鑰佹牱寮忥紙娌℃湁銆屾祦閲忎娇鐢ㄩ噺銆嶏級 | 鎺ㄧ殑鏄?`worker.js`锛堟槑鏂囨棫鐗堬級锛涚敤榛樿鐨?`worker.obf.js` 閲嶆帹 |
| 30 澶╅偅琛屾樉绀?0 鎴栨姤閿?| 鏃堕棿绐楄秴 `4w2d` 浼氳 CF 鎷掞紱纭鐢ㄧ殑鏄?`REPORT_HOST`/绐楀彛娌¤鏀瑰 |
| 閮ㄧ讲鎶?size 瓒呴檺 | 鍏嶈垂灞傚崟鑴氭湰 3 MiB锛屽綋鍓?1.61 MiB锛屽啀杩藉姞澶ч噺涓滆タ鍓嶅厛绠椾綋绉?|
| 鎵撳紑鏄櫥褰曢〉浣嗗瘑鐮佷笉瀵?| `ADMIN_TOKEN` 缁戝畾涓簡锛岄噸鎺?|
| `emby.qwwp.cc.cd` 鎵撲笉寮€ | 鏈満瀵硅鍩熷悕閾捐矾琚?RST锛屾崲 `emby.qwwp.us.ci` |
| 闈㈡澘寮广€孴his promise was created by a request that has since ended鈥︺€嶏紝`/api/routes`銆佷繚瀛樿妭鐐瑰叏 500 | 涓婃父 `ddlOnce()` 鎶?*鏈畬鎴愮殑 Promise** 缂撳瓨鍦ㄦā鍧椾綔鐢ㄥ煙 `ddlOnceStore`锛涢偅绗旇姹傚厛缁撴潫鏃讹紝鍚庣画璇锋眰鍐?await 瀹冨氨浼氭姏杩欎釜閿欙紝isolate 鏁翠釜搴熸帀锛堝彧鑳界瓑鍥炴敹锛夈€俙report-patch.js` 鏈熬宸叉妸 `ddlOnce` 瑕嗙洊鎴愩€屽彧缂撳瓨宸茶惤瀹氱殑缁撴灉銆嶏紝涓嶅啀璺ㄨ姹傛寔鏈?pending promise銆傜湅鍒拌繖涓敊灏遍噸鎺ㄤ竴娆℃崲鏂?isolate |

## 鍏€佷笂娓告洿鏂版€庝箞鍗囷紙淇濅綇浣犺嚜宸辩殑淇敼锛?

鏍稿績涓€鍙ワ細**浣犵殑淇敼鍙瓨鍦ㄤ簬 `report-patch.js`锛屾案杩滀笉鍘绘敼娣锋穯涓讳綋銆?* 鎵€浠ュ崌绾?= 鎹富浣?鈫?閲嶈创琛ヤ竵锛屽啿绐侀潰绉帴杩戦浂銆?

涓撶敤鍛戒护锛堝氨鏄负杩欎欢浜嬪啓鐨勶級锛?

```powershell
node proxyhub/upgrade.mjs               # 鍙湅锛氫笂娓告槸浠€涔堢増鏈€佽窡浣犵嚎涓婃槸鍚︿竴鑷淬€侀敋鐐硅繕鍦ㄤ笉鍦?
node proxyhub/upgrade.mjs --apply       # 鍗囩骇锛氭媺鏂扮増 + 浣撴 + 褰掓。鏃х増 + 閲嶆嫾 + 鏈湴娓叉煋涓€閬?
node proxyhub/upgrade.mjs --deploy      # 鍗囩骇骞剁洿鎺ユ帹閫佺嚎涓?
node proxyhub/upgrade.mjs --rollback    # 鍥炴粴鍒颁笂涓€娆″崌绾у墠鐨勬垚鍝侊紙鐢?worker.obf.prev.js锛?
```

瀹冩瘡娆′細鍋氳繖浜涗簨锛?

| 姝ラ | 璇存槑 |
|---|---|
| 鎷変笂娓?| 鍙?`worker.js`锛堟贩娣嗕富浣擄級涓?`鏄庢枃/worker.js`锛堣鐗堟湰鍙凤級锛屽甫 4 娆￠噸璇?|
| 浣撴閿氱偣 | 蹇呴』鏈?`async function buildDailyReport(`銆乣function playerNameFromUA(`銆乣export default{`锛涜嫢鍑虹幇 `const/let buildDailyReport =` 鎴栧凡瀵煎嚭鍚屽悕锛岀洿鎺ュ垽鑷村懡銆侀€€鍑虹爜 2 |
| 褰掓。 | 鏃ф垚鍝佸瓨 `proxyhub/worker.obf.prev.js`锛涗笂娓稿師鏂囨寜鐗堟湰+鏃堕棿鎴冲瓨 `proxyhub/upstream/` |
| 閲嶆嫾 | 涓讳綋 + 琛ヤ竵 鈫?`proxyhub/worker.obf.js` |
| 鑷 | 鑷姩 `build-obf.mjs --test` + 娓叉煋涓€閬嶆棩鎶ワ紙鏈湴 SQLite + 鐪熷疄 CF 娴侀噺锛?|
| 閮ㄧ讲 | 浠呭湪 `--deploy` 鏃舵帹閫侊紱澶辫触浼氭墦鍗?CF 鐨?errors |

**涓嶄細琚鐩栫殑涓滆タ**锛堝崌绾у墠鍚庨兘瀹夊叏锛夛細

- `report-patch.js`锛氫綘鐨勬棩鎶ラ€昏緫锛岀嫭绔嬫枃浠躲€?
- `ui-patch.js`锛氫綘鐨勭晫闈㈣ˉ涓侊紙鐧诲綍椤?+ 婕敾椋庯級锛岀嫭绔嬫枃浠躲€?
- D1 閲岀殑鏁版嵁锛歚routes`銆乣request_stats`銆乣visitor_logs`銆乣app_config`锛堥潰鏉块噷濉殑 TG Bot / ChatID / 鏁寸偣 / 鍚敤寮€鍏抽兘鍦?`app_config`锛夈€傞噸鎺ㄨ剼鏈笉纰版暟鎹簱銆?
- 鐜鍙橀噺缁戝畾锛歚deploy.mjs` 姣忔閮戒粠 env 閲嶆柊娉ㄥ叆 7 涓粦瀹氾紙鍚?`CF_API_TOKEN`銆乣CF_ZONE_ID`銆乣REPORT_HOST`锛夛紝涓嶄細鍥犱负閲嶆帹娑堝け銆?
- 鑷畾涔夊煙涓?Cron锛歚deploy.mjs` 骞傜瓑琛ラ綈锛屽凡瀛樺湪灏辫烦杩囥€?

**涓囦竴涓婃父鎶婃棩鎶ラ噸鍐欎簡**锛氳剼鏈細鍗″湪浣撴閭ｆ锛堥€€鍑虹爜 2锛夛紝涓嶄細鎺ㄤ竴涓潖鐗堟湰涓婂幓銆傝繖鏃跺彧闇€瑕佺湅涓や欢浜嬧€斺€擿buildDailyReport` 杩樺湪涓嶅湪銆乣playerNameFromUA` 鏀规病鏀瑰悕锛涘鐫€鎶ラ敊鏀?`report-patch.js` 閲岄偅涓€澶勫悕瀛楀嵆鍙紝涓讳綋浠嶇劧涓嶇敤鍔ㄣ€?

## 涔濄€乼oken 涓庢潈闄愶紙宸叉崲鎴愮獎 token锛?

浠ュ墠缁戣繘 Worker 鐨勬槸璐﹀彿绾ч儴缃?token锛屾潈闄愯繃澶с€傜幇鍦?Worker 閲岀粦鐨勬槸涓撶敤 token锛?

**`emby-proxy-deploy`** 路 `<你的 Cloudflare API Token>`锛坕d `8d3d4c5bd073b18cf013c6f9b81dbe1b`锛?

| 鑼冨洿 | 璧勬簮 | 鏉冮檺 |
|---|---|---|
| 璐︽埛 | Account | Workers Scripts **Edit**銆丏1 **Edit**銆丄ccount Settings **Read** |
| 鍖哄煙 | qwwp.us.ci銆乹wwp.cc.cd | Zone Settings **Read**銆丆ache Purge銆丏NS **Edit**銆丄nalytics **Read**銆乄orkers Routes **Edit** |

- 璧勬簮鑼冨洿锛氳处鎴?= Include 鏈处鍙凤紱鍖哄煙 = Include 鍙湁杩欎袱涓?zone銆?
- 杩欎唤鏉冮檺鏄湰椤圭洰鐨?*鏈€灏忓彲鐢ㄩ泦**锛氭帹鑴氭湰瑕?Workers Scripts Edit锛孌1 缁戝畾瑕?D1 Edit锛岀粦鑷畾涔夊煙瑕?Workers Routes Edit锛屾棩鎶ヨ娴侀噺瑕?Zone Analytics Read銆?
- 鍚屼竴鍙?token 涔熷閮ㄧ讲锛歚CF_API_TOKEN` 鎹㈡垚瀹冿紝`deploy.mjs --code` 鐓у父璺戯紙宸插疄娴嬶紝etag 姝ｅ父鎺ㄨ繘锛夈€?
- 鏃х殑 `cfut_...` 澶ф潈闄?token 2026-12-07 鍒版湡锛屽埌鏈熷悗鑷劧澶辨晥锛涙兂绔嬪埢鍋滅敤灏卞湪闈㈡澘 API Tokens 閲?Delete銆?
- token 鏄槑鏂囩粦杩?Worker 鐨勶紝**璋佺櫥褰曢潰鏉胯皝灏辫兘鐪嬪埌**锛屾墍浠?`ADMIN_TOKEN` 灏辨槸鍞竴闂ㄩ攣锛屽埆澶栦紶銆?

## 鍗併€佺晫闈細Emby 鐧诲綍椤?+ 婕敾闈㈡澘锛堟棩澶滃弻涓婚锛?

`ui-patch.js`锛堣拷鍔犲湪娣锋穯鐗堟湰鏈熬銆佹棩鎶ヨˉ涓佷箣鍚庯級鍙仛瑙嗚锛屼笉鍔ㄦ帴鍙ｃ€佷笉鍔?DOM 缁撴瀯閲岃窡鏁版嵁鏈夊叧鐨勮妭鐐广€備笁浠朵簨锛?

| 鏀瑰姩 | 浣滅敤鐐?| 鍋氭硶 |
|---|---|---|
| 棣栭〉榛樿涓嶈鐧诲綍鍗＄洊浣?| `tag === "landing"` | 瑕嗙洊灞?`#embyHost` 榛樿 `display:none`锛涘彧鏈夌偣 `a[href="#enter"]`锛忔枃鏈€岀櫥褰曢潰鏉?路 绠＄悊鎺у埗鍙?路 杩涘叆鎺у埗鍙般€嶆墠 `open()`锛堟崟鑾烽樁娈靛鎵橈紝涓旀嫤浣忛粯璁よ烦杞級锛沗fetch('/api/me')` 鍒ゅ畾宸茬櫥褰曞垯鐐瑰嚮鐩存帴鍥為潰鏉?|
| 鐧诲綍椤靛苟鍏ュ悓涓€濂楁极鐢婚 | `tag === "landing"` | 娉ㄥ叆 **Shadow DOM** 瑕嗙洊灞傦細绾稿簳缃戠偣 + 澧ㄧ嚎鍗＄墖 + 6px 纭姇褰?+ 銆岀 1 鏍笺€嶅窘绔?+ 榛勮壊璐寸焊鎸夐挳锛屽ご鍍忔柟褰㈠ⅷ妗嗭紱娣辫壊璧?`:host-context(.dark)`銆傛牱寮忓叧鍦?shadow 閲岋紝钀藉湴椤靛師鏈?CSS 杩涗笉鏉?|
| 鍚庡彴闈㈡澘婕敾鏍煎瓙锛堟棩澶滃弻涓婚锛?| `tag === "panel"` | 缃戠偣搴曪紜2.5px 澧ㄧ嚎锛嬬‖鎶曞奖銆併€岀 N 鏍笺€嶅窘绔犮€佹寜閽创绾搁锛涢鑹插叏璧?`--cmi-*`锛宍.dark` 涓嬪垏娣辩焊娴呭ⅷ銆備袱鍒?grid锛堚墹980px 鏀舵垚鍗曞垪锛夛細1 閫氭爮 鈫?2 宸?/ 4 鍙宠法涓よ 鈫?3 宸︿笅 鈫?5 閫氭爮 鈫?6 宸?/ 7 鍙筹紙绛夐珮锛夆啋 8 閫氭爮 |
| 妯″紡鍗℃敼妯帓 | `.mode-cards` | 涓夊垪涓よ锛屾瘡鏍笺€屽浘鏍囷紜璁℃暟銆嶅湪宸︺€併€屽悕绉般€嶅湪鍙炽€佽鏄庢暣琛岋紱鎶婁笂娓哥珫闀挎潯鍘嬫垚 56px 绐勬潯锛坄order` + `flex-wrap`锛宍sf-toggle` 缂╂垚涓嶅彲鐐癸級 |
| 銆屾暟鎹粺璁°€嶆寜閽?| 椤舵爮 `.tb-icon-btn[onclick="openDashboard()"]` | 鍐呭宸叉惉杩涢灞忥紝鎸夐挳 `display:none`锛涘脊绐楁湰浣撶暀鐫€锛堟帶鍒跺彴浠嶅彲 `openDashboard()`锛?|
| 寮圭獥鍐呭鎷嗘垚绗?6鈥?3 鏍?| `tag === "panel"` | `bootDash()` 鍏?`openDashboard()` 鎶婂浘琛?鐑姏鍥?鏃ュ織鎷夎捣鏉ュ啀 `closeDashboard()`锛岀劧鍚?`dataCards()` 鎸夐€夋嫨鍣ㄦ妸鍧楁惉杩涘叓寮犲崱锛堣涓嬭〃锛夈€俙move()` 閲?`mode=panel` 鏃舵惉鐨勬槸鏁村潡 `.chart-panel`锛堣繛鏍囬锛夛紱鎼畬瀵规瘡寮犲崱 canvas 璋冧竴娆?`Chart.getChart(cv).draw()`鈥斺€斿悗鍙版爣绛鹃〉閲?rAF 涓嶈窇锛屽彧 `render()` 鐨勮瘽鐢诲竷浼氬仠鍦ㄧ┖鐧藉抚 |
| 宸插弽浠ｇ殑濯掍綋搴撻粯璁ゅ睍寮€ | `tag === "panel"` | 杞藉叆鍚庤皟涓€娆?`toggleNodesCollapse()`锛宍MutationObserver` 绛夊紓姝ヨ妭鐐规覆鏌撳畬鍐嶈ˉ涓€娆★紱鎵嬪姩鏀惰捣鍚庝笉鍐嶆拺寮€ |
| 鍗＄墖鍙崰鍐呭楂樺害 | `tag === "panel"` | `#view-nodes{align-items:start}` + 姣忓紶鏁版嵁鍗?`align-self:start`銆傚師鏉ュ畠浠?`stretch` 鍒板悓琛屾渶楂樺崱鐨勯珮搴︼紝8/11 鏍煎唴瀹瑰彧鏈?180 澶氬儚绱狅紝鍗″嵈琚媺鍒?400 澶氾紝涓嬪崐鎴叏鏄┖鐨?鈥斺€?鐪嬭捣鏉ュ氨鏄€岀粺璁¤〃绌鸿繖涔堝銆?|
| 鎸夐挳缁熶竴璐寸焊 | `tag === "panel"` | `#view-nodes button, .tp-button, select` 涓€娆℃€ф姽骞充笂娓镐袱濂楅鏍硷紙`.btn-submit` 鐨勭传鑹插渾瑙掕兌鍥娿€乣.purge-mini` 鐨勬嫙鐗╁弻闃村奖锛夛紝缁熶竴 32px 楂樸€?2.5px 瀛椼€?px 澧ㄧ嚎銆乣2px 2px 0` 纭姇褰憋紱`select` 鍙充晶鐣?30px 闃茬澶村帇瀛椼€備箣鍓嶃€屾寜閽儚璐存浜嗐€嶅氨鏄袱绉嶉槾褰卞彔鍦ㄤ竴璧?|
| Emby 鑺傜偣鍗¤儗鏅彲鏀?| 璁剧疆椤?`#cmiStyleCard` | 6 涓璁捐壊鍧?+ 鍙栬壊鍣?+ 鑳屾櫙鍥?URL锛屽€煎瓨 localStorage锛坄cmi.embyCardColor` / `cmi.embyCardImg`锛夛紝鍐欒繘 `--cmi-emby-bg` / `--cmi-emby-img`锛沗.emby-card` 鏀惧紑 `height:auto / max-height:none / overflow:visible`锛屽崱鐗囨寜鍐呭鎾戝紑锛屼笉鍐嶈鍥哄畾楂樺害鎴垚涓€澶х墖绌虹櫧 |

鍑犱釜瀹炵幇缁嗚妭锛屾敼鐨勬椂鍊欏埆韪╋細

| 鏍?| 鍐呭 | 妗岄潰浣嶇疆 | 鏁版嵁鏉ユ簮鑺傜偣 |
|---|---|---|---|
| 6 | CF 棰濆害 + 鎾斁鏉ユ簮鍦板尯 | 宸?| `#cfQuotaCard`銆乣#cfCountryList` |
| 7 | 璇锋眰鐘舵€?+ 鍒嗘椂鏇茬嚎锛堝悓涓€鏍奸噷骞舵帓涓ゅ潡锛?| 鍙?| `#cfStatusChart`銆乣#cfHourChart` |
| 8 | 鎾斁瓒嬪娍 | 宸?| `#trendChart` |
| 9 | 鏉ユ簮鍗犳瘮 | 鍙?| `#locationChart` |
| 10 | 鎾斁鐑姏鍥?| 宸?| `#heatmapContainer` + 鏍囬 |
| 11 | 鑺傜偣鎺掕 TOP5 | 鍙?| `#top5-simple-container` |
| 12 | 瀹㈡埛绔粺璁?| 閫氭爮 | `#player-stats-container` |
| 13 | 璁块棶鏃ュ織 | 閫氭爮 | `.table-wrapper` + 鏍囬 |

瑕佽皟椤哄簭鍙敼涓ゅ锛歚__DATA_CARDS`锛堟牸鍙枫€佹爣棰樸€乣span`锛夊拰 CSS 閲?`#view-nodes>#cmiXxxCard{grid-column:N}`锛涚紪鍙峰窘绔犵敱 `number()` 鎸?DOM 椤哄簭鑷姩閲嶆帓銆傜獎灞忥紙鈮?80px锛夌粺涓€鍥炶惤鍗曞垪銆?

| 鍧?| 璇存槑 |
|---|---|
| 闈㈡澘妯℃澘**娌℃湁** `</body>` | `HTML_UI` 缁撳熬鏄?`<!-- NODE_SAVE_GLOW_END -->`锛屾墍浠ユ敞鍏ラ€昏緫鏄?`</body>` 鈫?`</html>` 鈫?鐩存帴鎺ユ湯灏撅紝涓夌骇鍏滃簳 |
| 绔欑偣 CSS 鍙橀噺浼氳 `body.dark` 瑕嗙洊 | 婕敾閰嶈壊鍏ㄩ儴鐢ㄧ嫭绔嬪墠缂€ `--cmi-*`锛屼笉鐢?`--bg/--card` 杩欎簺绔欏唴鍙橀噺鍚嶏紝鍚﹀垯 `var()` 瑙ｆ瀽鍒版繁鑹插€?|
| 鍙屼富棰?| 涓嶅啀鎽?`dark` 绫伙紙鏃х増骞茶繃锛夈€俙html[data-comic]` 涓?`html[data-comic].dark` 鍚勫畾涔変竴濂?`--cmi-*`锛岀珯鐐圭殑 `toggleDarkMode()` 鐓у父鍙敤锛涜剼鏈彧鍋?`html`/`body` 鐨勭被鍚屾 |
| 缂栧彿寰界珷涓嶆斁鍦?`::before` | 鍗＄墖鍦?`overflow:hidden` 涓嬩細瑁佹帀锛屾斁寮€ `overflow` 鍙堜細闇茬珯鐐圭殑瑁呴グ灞傦紙涓€鍧楅粦鑹插潡锛夆€斺€旀敼鎴?JS 寰€鍗＄墖鏈€鍓嶉潰鎻掍竴涓?`<span class="cmi-num">` |
| 鑳屾櫙姘村嵃瀛?| 绔欑偣鏈?`.dm-layer` 鐨勬枩鎺掕楗板瓧锛屾极鐢婚閲屽浣欙紝宸?`display:none` |
| Shadow DOM | 鐧诲綍椤靛繀椤昏繖涔堝仛锛氳惤鍦伴〉鏈夊ぇ閲忓娉涢€夋嫨鍣紝鐩存帴鎶婂崱鐗囧杩?`body` 浼氳鍘嬫垚涓€鍒楃珫鎺掑瓧 |
| 澶村儚 | 椤舵爮 logo 鏈韩鏄笂娓哥殑 `<img class="topbar-logo" src="...MAKKA_EMBY.JPG">`锛屾墍浠ユ棫鐗堝悜瀹?`innerHTML` 鎻掑浘鐗囨牴鏈棤鏁堬紙杩欏氨鏄€屽ご鍍忔€庝箞鍙樹簡銆嶏級銆傜幇鍦ㄧ洿鎺ユ崲 `src`锛屽師鍥惧瓨杩?`data-cmi-orig`锛屽姞杞藉け璐ヨ嚜鍔ㄥ洖閫€ |
| 鍦扮悆鍙墿涓€鍗?| 涓婃父缁?canvas 鍐呰仈浜?`width/height:min(420px,100%)`锛岀埗绾у張琚?`max-height` 瑁併€傝ˉ涓佹敼鎴?`#geoStage3d{aspect-ratio:1/1;max-width:320px}` + `canvas{width/height:100%}` |\n| 棣栧睆缁熻涓€鐩淬€屽姞杞戒腑銆?| 閭ｄ笁缁勮兌鍥婂彧鍦ㄦ墦寮€銆屾暟鎹粺璁°€嶅脊绐楁椂鎵嶆媺銆傝ˉ涓佸湪棣栭〉鑷繁鎷?`/api/analytics` 涓?`/api/cfusage`锛堝け璐?3.2 绉掗噸璇曚竴娆★級锛?xx锛忕紦瀛樺懡涓紡琚嫤鎴紡甯﹀ 閮藉甫 `title` 璇存槑 |\n| 鎯虫暣浣撳叧鎺?| 娉ㄩ噴 `ui-patch.js` 鏈熬閭ｆ `htmlResponse = ...`锛岄噸鏂?`node proxyhub/build-obf.mjs` 鍐嶆帹 |
