# RUNBOOK｜小鳥遊星野篇

## 目前狀態

- 本機原生 HTML/CSS/JS 遊戲來源在 `src/`；GitHub Pages 的 `site/` 由建置步驟產生且已加入 `.gitignore`。
- 15 章/373 個節點的劇本以 `src/story.js` 為準；劇情對話演出維持傳統 Galgame 名稱列和對話框。
- GitHub Actions workflow 位於 `.github/workflows/deploy-pages.yml`，對 `main` push 及手動觸發執行驗證、建置及 Pages 發布。
- 瀏覽器視窗冒煙：390x844 和 844x390 已完成選項、存檔/續讀、設定頁和首頁檢查；橫向首頁修正後選單按鈕皆在首屏，真機 Safari/Chrome 仍待設備。
- Pages 已啟用 GitHub Actions source，首次部署成功；Landscape 修正待 commit/push 和正式 URL 回歸。
- 下一步：推送 landscape 修正至 `main`，再驗證正式 URL `https://310111-design.github.io/hoshino-galgame/`。

## 常用指令

```sh
npm test
npm run validate:story
npm run validate:experience
npm run assets:check
npm run audio:check
npm run audio:import
npm run build
npm start
```

本機預覽預設 `http://127.0.0.1:4173`。設定/進度存於當前瀏覽器 `localStorage`，清除瀏覽器資料會清除本機存檔；不會跨裝置同步。

## 外部待補

- PixAI：星野 AU 立繪、表情與服裝；依工單記下生成 provenance，勿使用未授權參考圖。
- Gemini：汐見市場景背景和生日 CG；依工單鎖定虛構地標的視角/空間。
- Live2D：分層源檔、綁定、runtime 和授權尚未交付；維持 SVG fallback。
- VO：15 筆候選台詞、提供者/方案/模型/生成日期與發布授權尚未核實；目前不配置 API Key。

## 自動續跑步驟

1. 先讀 `knowledge/plan.md` 和與本輪相關的 `experience/EXP-*` 卡。
2. 先做可完成的部署、驗收或品質工作；不可用缺外部素材當作停工理由。
3. 執行上方校驗/build 指令；遇到測試問題先修正再回歸。
4. 新增或修正可重用的 EXP 卡，更新 `experience/index.json`、`knowledge/experience.md`、`knowledge/plan.md`、本檔和 `docs/iterations.md`。
5. commit/push，檢查 Actions 和 Pages，將實際結果記入下一次迭代紀錄。
