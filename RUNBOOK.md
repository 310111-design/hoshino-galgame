# RUNBOOK｜小鳥遊星野篇

## 目前狀態

- 本機原生 HTML/CSS/JS 遊戲來源在 `src/`；GitHub Pages 的 `site/` 由建置步驟產生且已加入 `.gitignore`。
- 15 章/374 個節點的劇本以 `src/story.js` 為準；劇情對話演出維持傳統 Galgame 名稱列和對話框。
- GitHub Actions workflow 位於 `.github/workflows/deploy-pages.yml`，對 `main` push 及手動觸發執行驗證、建置及 Pages 發布。
- 瀏覽器視窗冒煙：390x844 和 844x390 已完成選項、存檔/續讀、設定頁和首頁檢查；橫向首頁修正後選單按鈕皆在首屏，真機 Safari/Chrome 仍待設備。
- Pages 已啟用 GitHub Actions source，正式站可玩且桌面續讀冒煙通過；GitHub Pages 正式 URL：`https://310111-design.github.io/hoshino-galgame/`。
- 最新部署 SHA 為 `13d7825f902e1d41f0106c45b5f95fa47be19712`，Actions run #10 成功；本輪正式首頁回應 HTTP 200。
- 下一步：使用者指定的 Gemini 四張圖（星野立繪、教室、夕映坂、生日 CG）已生成及目視；來源圖不進 Repository。頁面下載自動化逾時；請從已保留 Gemini 對話手動匯出到 `inbox_art/from_gemini/`，生日 CG 須達 1600×900，之後才作尺寸、品質及權利審查。詳見 EXP-0011。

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
- Gemini：星野 AU 立繪、春日教室、夕映坂夏景、生日 CG 已生成並在 Gemini 對話目視。下載檔目前未進工作區；生日 CG 預覽 1344×756 需重生/放大；全部輸出保留 `external_pending`，直到手動匯出、驗圖和權利核查。
- Live2D：分層源檔、綁定、runtime 和授權尚未交付；維持 SVG fallback。
- VO：15 筆候選台詞、提供者/方案/模型/生成日期與發布授權尚未核實；目前不配置 API Key。

## 自動續跑步驟

1. 先讀 `knowledge/plan.md` 和與本輪相關的 `experience/EXP-*` 卡。
2. 先做可完成的部署、驗收或品質工作；不可用缺外部素材當作停工理由。
3. 執行上方校驗/build 指令；遇到測試問題先修正再回歸。
4. 新增或修正可重用的 EXP 卡，更新 `experience/index.json`、`knowledge/experience.md`、`knowledge/plan.md`、本檔和 `docs/iterations.md`。
5. commit/push，檢查 Actions 和 Pages，將實際結果記入下一次迭代紀錄。

## 角色參考與生成圖交接

- 所有含星野的 Gemini 立繪/CG 都附原作遊戲立繪作身份參考；CG 另用本專案 AU 立繪維持外觀連續。按 EXP-0009/0010 記錄來源與提示，不用文字提示單獨重生角色。
- 原作角色參考圖不進 Repository。生成輸出在檔案匯出、解析度/構圖檢查、帳戶與產品條款、參考圖及衍生作品發布權核對完成前都維持 `external_pending`。
- Gemini 產圖紀錄和四項實際提示見 `prompts/gemini_runs/2026-12-20-hoshino-art.md`；目前需使用者從該對話將四張圖匯出到 `inbox_art/from_gemini/`，生日 CG 要至少 1600×900。
