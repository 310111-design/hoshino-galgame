# 小鳥遊星野篇｜Web Galgame

狀態：全年主線及可遊玩的原生網頁遊戲已實作；GitHub Actions/Pages 工作流程已建，待推送 `main` 並完成公開站驗收。遊戲 runtime 不需要下載或安裝。

## 遊玩

- GitHub Repository：[310111-design/hoshino-galgame](https://github.com/310111-design/hoshino-galgame)
- GitHub Pages 正式網址：[部署後直接遊玩](https://310111-design.github.io/hoshino-galgame/)
- 開啟網址後選「開始遊戲」，輸入姓名即可；點擊/觸控閱讀區或按 Enter 推進。可使用自動、跳過、歷史、存檔和暫停選單。

正式網址須等 main 分支 workflow 首次部署成功後開放。Windows/macOS 桌面瀏覽器、iPhone Safari、Android Chrome 與平板使用同一套內容，CSS 會依螢幕寬高重新排版。

## 已實作功能

- 15 章、373 節點：含夏初熟悉序幕、春季初識到翌年春季、四季、告白、交往日常、1 月 23 日生日和幸福收尾。
- 無分歧互動選項、LINE 訊息、逐字顯示、鍵鼠/觸控推進、自動播放、已讀跳過、對話歷史。
- 五個手動存檔欄、自動存檔、快速存讀、章節重玩、回憶解鎖及設定（含小/標準/大對話字級）。
- 本機 SVG 角色圖、CSS 場景、Web Audio 合成提示音；可選用裝置的繁體中文語音朗讀。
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

進度和設定儲存在目前瀏覽器的 `localStorage`，不會跨裝置/瀏覽器同步；清除網站資料會移除本機存檔。正式立繪、CG、Live2D 模型、錄製 BGM/SE 和授權角色配音尚未提供。SVG/CSS 及瀏覽器系統語音是明確標記的 fallback，不代表正式美術或配音完成。

PixAI/Gemini 工單在 `prompts/`；收件圖放到 `inbox_art/`，由 `npm run assets:import` 檢查。語音盲測文案及來源 manifest 分別在 `prompts/vo_blind_test.json` 和 `assets/vo_manifest.json`。外部素材需自行確認生成模型、參考來源和授權；通過尺寸檢查不等於權利或美術驗收。

## 專案文件

- [開發路線圖](knowledge/plan.md)
- [結構化經驗庫總覽](knowledge/experience.md)
- [待決/已採用決策](knowledge/decision.md)
- [故事、人物、素材、音訊、UI、系統規格](knowledge/)
- [交接與續跑手冊](RUNBOOK.md)
- [研究快照與來源限制](experience/research_snapshots/2026-12-20-platform-and-licensing.md)

## 權利註記

本作是依提供企劃製作的非官方衍生 AU；網站程式和新增文字為本專案自行製作，不含原作圖片、配樂或聲優錄音。公開散布與商用仍須由發佈者確認原角色及新增素材的適用權利。
