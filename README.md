# 放學後，與星野同行｜Web Galgame

狀態：全年主線及網頁遊戲已發布；本版依使用者要求接入現有美術，部署結果以 GitHub Actions 紀錄為準，裝置驗收仍需進行。遊戲不需要下載或安裝。

## 遊玩

- GitHub Repository：[310111-design/hoshino-galgame](https://github.com/310111-design/hoshino-galgame)
- GitHub Pages 正式網址：[線上遊玩](https://310111-design.github.io/hoshino-galgame/)
- 開啟網址後選「開始遊戲」，輸入姓名即可；點擊/觸控閱讀區或按 Enter 推進。可使用自動、跳過、歷史、存檔和暫停選單。

正式網址提供已部署版本；本版美術的部署結果以 GitHub Actions 紀錄為準。Windows/macOS 桌面瀏覽器、iPhone Safari、Android Chrome 與平板使用同一套內容，CSS 會依螢幕寬高重新排版。

## 已實作功能

- 25 章、567 節點：含夏初熟悉序幕、春季初識到翌年春季、10 篇補充日常、四季、告白、交往日常、1 月 23 日生日和幸福收尾。
- 無分歧互動選項、LINE 訊息、逐字顯示、鍵鼠/觸控推進、自動播放、已讀跳過、對話歷史。
- 五個手動存檔欄、自動存檔、快速存讀、章節重玩、回憶解鎖及設定（含小/標準/大對話字級）。
- 本版已有 37 張場景背景，其中 35 張接入相符劇情；冬日公園和春日走廊背景保留備用。新增夏季教室、公園日景與黃昏、秋日坡道與公園五張原生背景，修正新增日常篇的季節落差。另有八款服裝與姿態立繪及 18 個表情圖層。秋日、春日私服與海邊赤腳圖使用完整單張立繪，其餘未對應場景或服裝保留 SVG/CSS 備援。花瓣、雨和雪使用 PixiJS 粒子效果，無法使用時保留 CSS 備援。
- 已接入 250 條 Fish Audio 日文 AI 角色語音，可在設定中啟用；缺檔時使用裝置語音朗讀備援。包括原有主線／生日篇 159 條和新增日常 91 條。所有音檔仍待逐句音質審查，發布權利尚未核實；逐句狀態見 `assets/fish-audio-production.json`。
- 四季各有一首 Gemini 背景音樂，按目前章節季節播放；曲名、時長與來源記錄見 [音訊素材](docs/audio-assets.md)。
- 回憶鑑賞支援季節篩選、台詞及現有插畫；15 個回憶錨點中有 8 個配置 CG（生日回憶含兩種插畫），`festival`、`habit`、`movie`、`christmas`、`ordinary`、`march`、`ending` 目前沒有專屬 CG。新增的 10 篇日常沿用背景、立繪與粒子效果，尚無獨立回憶錨點或 CG。
- GitHub Actions 會跑故事/經驗/素材/語音校驗，重建靜態檔後部署至 Pages。

## 本機預覽與驗證

需 Node.js；在專案目錄執行：

```sh
npm start
```

接著開啟 `http://127.0.0.1:4173/`。主要檢查指令：

```sh
npm test
npm run validate:story
npm run validate:experience
npm run assets:check
npm run audio:check
npm run build
```

原始碼在 `src/`；`npm run build` 乾淨產生 `site/`，不需提交建置輸出。workflow 設定在 `.github/workflows/deploy-pages.yml`。

## 存檔與外部待補

進度和設定儲存在目前瀏覽器的 `localStorage`，不會跨裝置/瀏覽器同步；清除網站資料會移除本機存檔。四季背景音樂由 Gemini 生成，依章節季節播放；帳戶方案與公開發布權利仍待確認。Live2D、額外錄製環境音／SE、7 個回憶錨點的專屬 CG，以及全部配音與 BGM 的逐句聽檢和發布權利審查仍待處理。

既有背景原生 1344×756，已等比例放大至 1600×900；先前補上的四張背景亦輸出為 1600×900，未裁切；生日篇銀波商店街及本次新增的五張季節背景維持 Gemini 原生 1344×756，未裁切或放大。插值放大不增加原生細節。現有 CG 保留原生 1344×756。五套分層立繪由 1024×1024 原圖處理，秋日、春日私服與海邊赤腳圖是 832×1248 完整單張立繪；放大不會增加原生細節。生日雪夜版與正文晴朗午後不同，僅供鑑賞。來源及處理詳見 [背景](docs/background-art.md)、[立繪](docs/portrait-provenance.md) 和 [CG](docs/cg-assets.md)。

PixAI/Gemini 工單在 `prompts/`；已接入素材記錄於 `assets/runtime_manifest.json`，原收件工單仍由 `npm run assets:import` 檢查。語音盲測文案及來源 manifest 分別在 `prompts/vo_blind_test.json` 和 `assets/vo_manifest.json`。生成模型、參考來源和權利仍待確認；通過尺寸檢查不等於權利或美術驗收。

Fish Audio 日文語音腳本在 `assets/vo_script_ja.json`，逐句來源和狀態在 `assets/fish-audio-production.json`；`node scripts/import-fish-voices.mjs` 預覽下載檔配對，加入 `--apply` 才會複製音檔並更新播放清單；替換已有音檔時另加 `--replace`。目前 250 條均使用 Fish Audio「星野」/Drama 3。授權狀態仍未核實。ElevenLabs 舊流程仍見 [音訊製作](docs/elevenlabs-audio.md)。

## 專案文件

- [開發路線圖](knowledge/plan.md)
- [結構化經驗庫總覽](knowledge/experience.md)
- [待決/已採用決策](knowledge/decision.md)
- [故事、人物、素材、音訊、UI、系統規格](knowledge/)
- [交接與續跑手冊](RUNBOOK.md)
- [研究快照與來源限制](experience/research_snapshots/2026-12-20-platform-and-licensing.md)

## 權利註記

本作是依提供企劃製作的非官方衍生 AU；網站程式和新增文字為本專案自行製作，不含原作圖片、配樂或聲優錄音。公開散布與商用仍須由發佈者確認原角色及新增素材的適用權利。
