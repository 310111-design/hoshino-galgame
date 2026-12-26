# RUNBOOK｜小鳥遊星野篇

## 目前狀態

- 本機原生 HTML/CSS/JS 遊戲來源在 `src/`；GitHub Pages 的 `site/` 由建置步驟產生且已加入 `.gitignore`。
- 25 章/567 個節點的劇本以 `src/story.js` 為準，含原有 15 章和新增 10 篇日常；劇情對話演出維持傳統 Galgame 名稱列和對話框。
- GitHub Actions workflow 位於 `.github/workflows/deploy-pages.yml`，對 `main` push 及手動觸發執行驗證、建置及 Pages 發布。
- 瀏覽器視窗冒煙：390x844 和 844x390 已完成選項、存檔/續讀、設定頁和首頁檢查；橫向首頁修正後選單按鈕皆在首屏，真機 Safari/Chrome 仍待設備。
- Pages 已啟用 GitHub Actions source，正式站可玩且桌面續讀冒煙通過；GitHub Pages 正式 URL：`https://310111-design.github.io/hoshino-galgame/`。
- 已驗證回憶鑑賞提交 `f03e88c66cc02c641263f02a2a1e82ea38ba452a` 的 Actions run #22 成功，正式首頁及鑑賞模組回應 HTTP 200；本版美術的部署結果以對應 Actions 紀錄為準。
- 最新提交 `80f3f7ec55a4d711802afb5ab6a059804b9fdc06` 的 Actions run `51901583034` 成功；正式首頁、劇本、背景選圖、立繪、粒子、樣式和抽查背景圖均回應 HTTP 200。此前語音提交 `c3e18c0095ab6ad723ac0e46e5a9aa2164348ac5` 的 Actions run `51897886338` 成功，線上播放清單共 250 條，其中 91 條為日常篇。
- 原始碼登錄 37 張背景：35 張對應劇情場景，冬季朝凪公園與春季走廊保留備用；五張新季節背景修正夏季教室／公園及秋季坡道／公園的季節落差。角色素材包含 8 張劇情立繪、1 張首頁立繪與 18 個表情圖層。
- 5 張 CG 中，雨天共傘、海邊、晴天生日回憶冊及夕映坂告白用於相符正文與鑑賞；雪夜生日回憶冊與正文時段及角色眼色不同，僅供鑑賞。
- 背景與 CG 原圖尺寸均為 1344×756；背景以等比例輸出 1600×900，本輪新增的藤棚路口與朝凪台背景也從 1344×756 放大，CG 保留原尺寸。部分立繪由 1024×1024 雙視圖擷取並放大，其他立繪為 832×1248 單人圖；表情由 1024×1024 九宮格擷取。放大不增加原生細節。來源與差異見 `docs/background-art.md`、`docs/portrait-provenance.md`、`docs/cg-assets.md` 及 `assets/runtime_manifest.json`。
- Fish Audio 250 條日文角色語音已接入劇情清單，包含既有主線／生日篇 159 條及新增日常篇 91 條；缺檔仍有裝置 TTS 備援。逐句來源保留在 `assets/fish-audio-production.json`；音檔均為 `generated_pending_review`，發布權利和逐句音質仍待人工審查，授權狀態維持 `unverified`。
- 新增的 10 篇日常章節已有 22 個場景背景映射、既有季節立繪及 PixiJS 粒子效果；場景用圖和穿搭映射分別見 `docs/background-art.md`、`docs/portrait-provenance.md`。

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

- 其他場景、服裝和回憶插畫尚未全部完成；缺圖情境保留既有 SVG/CSS 與文字回憶。
- 依使用者要求接入圖片；角色相似度、直橫屏裁切、生成服務及原作角色的公開使用權利仍需確認，不因接入或放大而標記 `verified`。
- Live2D：分層源檔、綁定、runtime 和授權尚未交付；現有角色為靜態立繪與表情圖層。
- VO：250 條 Fish Audio 日文 AI 語音已接入；Fish Audio 條款及音色權利仍未完成逐項核實，manifest 維持 `license_status: unverified`。使用者說明遊戲非商業；正式權利清查與逐句音質審聽仍待辦。

## 自動續跑步驟

1. 先讀 `knowledge/plan.md` 和與本輪相關的 `experience/EXP-*` 卡。
2. 先做可完成的部署、驗收或品質工作；不可用缺外部素材當作停工理由。
3. 執行上方校驗/build 指令；遇到測試問題先修正再回歸。
4. 新增或修正可重用的 EXP 卡，更新 `experience/index.json`、`knowledge/experience.md`、`knowledge/plan.md`、本檔和 `docs/iterations.md`。
5. commit/push，檢查 Actions 和 Pages，將實際結果記入下一次迭代紀錄。

## 角色參考與生成圖交接

- 原作角色圖只作生成參考，不放入 Repository；生成參考、尺寸、處理與適用權利分別記錄，不以接入推定授權或美術驗收完成。
- 原 Gemini 收件工單與網站現用素材是兩份紀錄：`assets/import_manifest.json` 保留原收件狀態；`assets/runtime_manifest.json` 記錄本次實際接入項目。舊提示見 `prompts/gemini_runs/2026-12-20-hoshino-art.md`。
