# 背景圖來源與接線紀錄

使用者要求將 Gemini 素材導入遊戲。現有十五張已放入 `src/assets/backgrounds/`；十四張用於相符的劇情場景，走廊圖因劇本沒有對應場景而保留備用。使用者的指示授權本次使用；帳戶方案、部分參考資料及權利適用範圍的詳細紀錄尚待補齊，不能據此宣稱權利方已個別核可。

十五張輸入均為 1344×756 WebP。用 Pillow LANCZOS 等比例放大至 1600×900，沒有裁切，再存為品質 88 的 WebP；放大沒有增加原生細節。個別檔案供場景切換時載入。

| 遊戲檔案 | 使用範圍 | 輸入 SHA-256 | 輸出 SHA-256 |
| --- | --- | --- | --- |
| `classroom-spring.webp` | 春季晴天的教室 | `7241df132b2e9b63524f5a8f36408681aa29e7dfb7ca84b650df5f1bd26510d2` | `b8eb150d12be17b220ec8ab303c53716ad09a9cced6ce471b64aef8190215529` |
| `school-gate-spring.webp` | 四月晴天的校門 | `d7c1e19ce256c6e7ab005738f859c4c7c9fd8c809ff6d50bc7eb6a7a502dd4d0` | `e59b0b332053c7a50e60c99b9205ebea304076d953245c609431b6f242ab89cf` |
| `yuuei-slope-summer.webp` | 夏天晴朗黃昏與日落的夕映坂 | `a11b66aa61f4bdbe3f1953fa29f9a6a83d130d0622d24427cb396d36ff4acc24` | `e1ea65373143845801e39c2e5412c9af4a122e6c1fa8a26767fd8d740e92ac92` |
| `asanagi-park-spring.webp` | 春天晴朗的朝凪公園 | `591c1261351f140dc08ec6cfd8182a529c55fe69c8e040a3ce58349f80bd7a5f` | `73be29f8627e598c87be8a0f4fcf644f1fba47cb338a7c8b6fd2601e878b504c` |
| `asanagi-park-winter.webp` | 冬天晴朗午後的朝凪公園 | `ca550837055e87e48e99cc2e370acc7f3747473563be6a78ea53fa71ee4b3103` | `67b5113b848cf9b258b32039d817b35fdbf04abd6594ff88aed34734f91d0030` |
| `sea-summer.webp` | 夏天晴朗午後的海灣沙灘 | `0b068ae6f1a90f6f557b010c297eb6d777b8f06368a5b47494657f715c69254c` | `4cea1915e91e59514c614d6030aaab88c9fe9c637308fcbeb2b6be9d9519498c` |
| `school-hallway-spring.webp` | 春季校舍走廊；目前劇本無對應場景 | `fcd025ab483cca4299c361d80abad7bde28fd502cbd228ab433422ea7c6e0ba8` | `060fa9555dcb9dc1275c7cefa67b41bf318fa9a727e1193919b3bfdf184e1955` |

`selectBackgroundArt` 依地點、季節、天氣與時段選圖；雨天、海濱步道及其他沒有相符素材的場景仍用原本 CSS 背景。冬季生日公園不疊春季花瓣，冬季教室不在室內疊雪。播放場景、故事文字與存檔格式未更改。

## 暮雨咖啡：晴朗傍晚

- `murame-cafe-sunset.webp`：使用者要求下以 Gemini（Nano Banana 3）生成的原創無人物咖啡店內景，左側窗外為晴朗夕陽，畫面無可讀文字。僅對應秋季晴天傍晚的「暮雨咖啡」，不套用車站約定地點、陰天或雪夜。
- 原始輸出為 1344×756 WebP（匯出檔 `abba3f033b25ff37`），SHA-256 `ddf2ef65a3415a99fe282784b0188634f794934844c923d783928091c1561d87`；以 Pillow LANCZOS 等比例放大至 1600×900，無裁切，WebP 品質 88。遊戲輸出 SHA-256 `4a6560f5b882f4a11aad92bbc11e73ebb7575ca9bd57ff84c8755b42db4408e3`。放大不增加原生細節。
- 生成日期：2026-12-20；生成對話：https://gemini.google.com/u/1/app/3e6805e8e0191f0b?hl=zh-TW 。帳戶方案與輸出權利狀態尚待確認，記錄於 runtime manifest 並保留 `pending`。

## 夕映坂：春日晴朗黃昏

- `yuuei-slope-spring.webp`：Gemini Nano Banana 3 生成；春日晴朗黃昏的海濱坡道，左側住宅與電線桿、右側護欄與海灣，維持既有夏景地標。用於四月晴朗黃昏的夕映坂（主線 `anniversary`）；其他天氣與時間仍採相符場景或後備。
- 原始輸出 `watermarked_img_11908458989651495557.webp` 為 1344×756，SHA-256 `ebd7d51e62f22640df22f465c5f0a1d0ea7d4b71ce71f83d9260726c6c8d210f`；等比例放大至 1600×900、無裁切，WebP 品質 88，輸出 SHA-256 `a49504bce9833eb5b3828ac6d84eae60da80a1e64c4e8a2c6ec4397ad2807a9e`。放大不增加原生細節。
- 生成對話：https://gemini.google.com/u/1/app/3f12ddc361beeae6?hl=zh-TW 。帳戶方案與輸出權利狀態尚待確認，記錄於 runtime manifest 並保留 `pending`。

## 暮雨咖啡：陰天傍晚

- `murame-cafe-overcast.webp`：Gemini Nano Banana 3 生成；同一間咖啡店的陰天傍晚內景，窗外為灰藍色街景。用於秋冬陰天傍晚的「暮雨咖啡」及靠窗座位；車站、晴天與雪夜維持各自的選圖或後備。
- 原始輸出 `watermarked_img_9795264127418876196.webp` 為 1344×756，SHA-256 `473016cdedd3d3a1ad977b62fba1561b08530c45bccc369dc9e6143f14f58894`；等比例放大至 1600×900、無裁切，WebP 品質 88，輸出 SHA-256 `26f46467cc2baba1b1b104626217d681ccc53c4eef1adbbbdcad89ed2d54ec01`。放大不增加原生細節。
- 生成對話：https://gemini.google.com/u/1/app/3e6805e8e0191f0b?hl=zh-TW 第六輪。帳戶方案與輸出權利狀態尚待確認，記錄於 runtime manifest 並保留 `pending`。

## 暮雨咖啡：聖誕雪夜

- `murame-cafe-snow-night.webp`：Gemini Nano Banana 3 生成；與既有咖啡店相同的室內機位，窗外為雪夜，店內有少量節慶裝飾。用於冬季夜晚下雪時的「暮雨咖啡」（`christmas`）；其餘天候或時段維持各自選圖或後備。
- 原始輸出 `watermarked_img_16978156432653761409.webp` 為 1344×756，SHA-256 `2a71cd194ea6ccf97a3726012a3d8f9e0113858e061f06e438813ecb2b8f6636`；等比例放大至 1600×900、無裁切，WebP 品質 88，輸出 SHA-256 `486e58ce9569ddd10deda858cce558692264c6f98b04127d2b39fe535848b979`。放大不增加原生細節。
- 生成對話：https://gemini.google.com/u/1/app/3e6805e8e0191f0b?hl=zh-TW 第七輪。帳戶方案與輸出權利狀態尚待確認，記錄於 runtime manifest 並保留 `pending`。

## 汐見中央站：電影院入口

- `shiomi-cinema-lobby-overcast.webp`：Gemini Nano Banana 3 生成；小型電影院的入口大廳，含售票窗口和通向影廳的走廊，窗外為陰天。僅用於 `movie-date` 章的電影院入口；`first-date` 章同一地點的放映中場景不套用。
- 原始輸出 `watermarked_img_1705048921814489946.webp` 為 1344×756，SHA-256 `e0e3bcbc50e7364fc2275c3c3afe1321f928d3b19817c4e8bbc61dafe49ca40c`；等比例放大至 1600×900、無裁切，WebP 品質 88，輸出 SHA-256 `032ba14efef5442ad25157a1598055a6af82c4ecc49dd898802840f3e07487ea`。放大不增加原生細節。
- 生成對話：https://gemini.google.com/u/1/app/39e48008798bcb7d?hl=zh-TW 。帳戶方案與輸出權利狀態尚待確認，記錄於 runtime manifest 並保留 `pending`。

## 汐見丘高校：文化祭教室

- `classroom-festival-autumn.webp`：Gemini Nano Banana 3 生成；秋季晴上午的校園教室，窗外秋色，教室有少量無字活動裝飾。僅用於 `festival` 章的「汐見丘高校・文化祭」教室上午場景；校園中庭和其他季節教室仍採相符場景或後備。
- 原始輸出 `watermarked_img_8761846091533715760.webp` 為 1344×756，SHA-256 `431138154ca39d1eb832b62b9a56f75d830280b90fb0b820978cb4a9915f0a8e`；等比例放大至 1600×900、無裁切，WebP 品質 88，輸出 SHA-256 `c55a54b8fd497e8d6a876edec8104d5e430fe8d1192039704399b9873ceb1922`。放大不增加原生細節。
- 生成對話：https://gemini.google.com/u/1/app/af80e07ec48f339e?hl=zh-TW 。帳戶方案與輸出權利狀態尚待確認，記錄於 runtime manifest 並保留 `pending`。

## 汐見丘高校：文化祭中庭

- `school-courtyard-festival-autumn.webp`：Gemini Nano Banana 3 生成；校舍環繞的秋日晴朗午後中庭，呈現少量無字文化祭裝飾。僅用於 `festival` 章「校園中庭」午後場景，其他公園或天氣仍採相符場景或後備。
- 原始輸出 `watermarked_img_12837615582910952794.webp` 為 1344×756，SHA-256 `8463d2d15e4792e0a5d81769775ce0737b8ab50da632f588e7346a1eb6c1b31c`；等比例放大至 1600×900、無裁切，WebP 品質 88，輸出 SHA-256 `22c79687467c576e1018218bb6003a79dc1c93d50c297e6fcc5b7004ea7f41d9`。放大不增加原生細節。
- 生成對話：https://gemini.google.com/u/1/app/2fdf8192d2c8629f?hl=zh-TW 。帳戶方案與輸出權利狀態尚待確認，記錄於 runtime manifest 並保留 `pending`。

## 汐見丘高校：冬季陰天教室

- `classroom-winter-overcast.webp`：Gemini Nano Banana 3 生成；冬季陰天放學後的二年 B 班教室，窗外為無櫻花的冬日景色。僅用於 `ordinary` 章對應的陰天教室場景；不把室外飄雪效果覆蓋到室內。
- 原始輸出 `watermarked_img_5941489409346465734.webp` 為 1344×756，SHA-256 `a9b4e2ad635add1dd72d28af5ce0c02c904fe947440f80aef2ca91cf85889720`；等比例放大至 1600×900、無裁切，WebP 品質 88，輸出 SHA-256 `080e3ee020185665f605d825d8c9d1bb4332a221b1511a2ec827eff6392b755d`。放大不增加原生細節。
- 生成對話：https://gemini.google.com/u/1/app/1fa25f9c6d49dce4?hl=zh-TW 。帳戶方案與輸出權利狀態尚待確認，記錄於 runtime manifest 並保留 `pending`。

執行 `node --test tests/background-art.test.mjs` 核對實際劇本選圖、fallback、檔案格式與 1600×900 輸出尺寸；設置 `BACKGROUND_STAGING_DIR` 後還可驗證本機保留的五張原始候選。另需在手機及桌面畫面確認實際裁切。先前的提示及原有紀錄見 `prompts/gemini_jobs.md`、`prompts/gemini_runs/2026-12-20-hoshino-art.md`。

原 `assets/import_manifest.json` 記錄的兩張背景採另一組 PNG 收件路徑與 `external_pending` 狀態，並非本次網站實際使用的 WebP 接線清單。其餘五張尚無對應 manifest 項目；後續應把這份來源與實際檔案對齊，不要把尺寸轉換等同於完成權利或美術審核。
