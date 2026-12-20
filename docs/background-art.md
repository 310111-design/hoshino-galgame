# 背景圖來源與接線紀錄

使用者要求將 Gemini 素材導入遊戲。現有八張已放入 `src/assets/backgrounds/`；七張用於相符的劇情場景，走廊圖因劇本沒有對應場景而保留備用。使用者的指示授權本次使用；帳戶方案、部分參考資料及權利適用範圍的詳細紀錄尚待補齊，不能據此宣稱權利方已個別核可。

八張輸入均為 1344×756 WebP。用 Pillow LANCZOS 等比例放大至 1600×900，沒有裁切，再存為品質 88 的 WebP；放大沒有增加原生細節。個別檔案供場景切換時載入。

| 遊戲檔案 | 使用範圍 | 輸入 SHA-256 | 輸出 SHA-256 |
| --- | --- | --- | --- |
| `classroom-spring.webp` | 春季晴天的教室 | `7241df132b2e9b63524f5a8f36408681aa29e7dfb7ca84b650df5f1bd26510d2` | `b8eb150d12be17b220ec8ab303c53716ad09a9cced6ce471b64aef8190215529` |
| `school-gate-spring.webp` | 四月晴天的校門 | `d7c1e19ce256c6e7ab005738f859c4c7c9fd8c809ff6d50bc7eb6a7a502dd4d0` | `e59b0b332053c7a50e60c99b9205ebea304076d953245c609431b6f242ab89cf` |
| `yuuei-slope-summer.webp` | 夏天晴朗黃昏與日落的夕映坂 | `a11b66aa61f4bdbe3f1953fa29f9a6a83d130d0622d24427cb396d36ff4acc24` | `e1ea65373143845801e39c2e5412c9af4a122e6c1fa8a26767fd8d740e92ac92` |
| `asanagi-park-spring.webp` | 春天晴朗的朝凪公園 | `591c1261351f140dc08ec6cfd8182a529c55fe69c8e040a3ce58349f80bd7a5f` | `73be29f8627e598c87be8a0f4fcf644f1fba47cb338a7c8b6fd2601e878b504c` |
| `asanagi-park-winter.webp` | 冬天晴朗午後的朝凪公園 | `ca550837055e87e48e99cc2e370acc7f3747473563be6a78ea53fa71ee4b3103` | `67b5113b848cf9b258b32039d817b35fdbf04abd6594ff88aed34734f91d0030` |
| `sea-summer.webp` | 夏天晴朗午後的海灣沙灘 | `0b068ae6f1a90f6f557b010c297eb6d777b8f06368a5b47494657f715c69254c` | `4cea1915e91e59514c614d6030aaab88c9fe9c637308fcbeb2b6be9d9519498c` |
| `school-hallway-spring.webp` | 春季校舍走廊；目前劇本無對應場景 | `fcd025ab483cca4299c361d80abad7bde28fd502cbd228ab433422ea7c6e0ba8` | `060fa9555dcb9dc1275c7cefa67b41bf318fa9a727e1193919b3bfdf184e1955` |

`selectBackgroundArt` 依地點、季節、天氣與時段選圖；雨天、秋季文化祭、校園中庭、冬季教室、海濱步道及夜景等沒有相符素材的場景仍用原本 CSS 背景。冬季生日公園不疊春季花瓣。播放場景、故事文字與存檔格式未更改。

## 暮雨咖啡：晴朗傍晚

- `murame-cafe-sunset.webp`：使用者要求下以 Gemini（Nano Banana 3）生成的原創無人物咖啡店內景，左側窗外為晴朗夕陽，畫面無可讀文字。僅對應秋季晴天傍晚的「暮雨咖啡」，不套用車站約定地點、陰天或雪夜。
- 原始輸出為 1344×756 WebP（匯出檔 `abba3f033b25ff37`），SHA-256 `ddf2ef65a3415a99fe282784b0188634f794934844c923d783928091c1561d87`；以 Pillow LANCZOS 等比例放大至 1600×900，無裁切，WebP 品質 88。遊戲輸出 SHA-256 `4a6560f5b882f4a11aad92bbc11e73ebb7575ca9bd57ff84c8755b42db4408e3`。放大不增加原生細節。
- 生成日期：2026-12-20；生成對話：https://gemini.google.com/u/1/app/3e6805e8e0191f0b?hl=zh-TW 。帳戶方案與輸出權利狀態尚待確認，記錄於 runtime manifest 並保留 `pending`。

執行 `node --test tests/background-art.test.mjs` 核對實際劇本選圖、fallback、檔案格式與 1600×900 輸出尺寸；設置 `BACKGROUND_STAGING_DIR` 後還可驗證本機保留的五張原始候選。另需在手機及桌面畫面確認實際裁切。先前的提示及原有紀錄見 `prompts/gemini_jobs.md`、`prompts/gemini_runs/2026-12-20-hoshino-art.md`。

原 `assets/import_manifest.json` 記錄的兩張背景採另一組 PNG 收件路徑與 `external_pending` 狀態，並非本次網站實際使用的 WebP 接線清單。其餘五張尚無對應 manifest 項目；後續應把這份來源與實際檔案對齊，不要把尺寸轉換等同於完成權利或美術審核。
