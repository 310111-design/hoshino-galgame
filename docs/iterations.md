# 迭代紀錄

## 2026-12-20｜依使用者指示加入 Gemini 角色圖像參考

- 首次文字提示只產生一般粉髮角色，使用者指出與指定角色不一致，要求參考原作角色圖。
- 以 Blue Archive Wiki 的 Hoshino 遊戲角色立繪作 Gemini 視覺身份參考，提示只保留髮色/髮束、臉部、金色半睜眼與慵懶神情，將服裝改成既定現代高中 AU。
- 原始參考圖僅作 Gemini 輸入，沒有放進專案；Gemini Auto（頁面顯示 Nano Banana 3）已生成並逐張目視星野 AU 立繪、春日教室、夕映坂夏景及生日 CG。生日 CG 預覽為 1344×756，低於 manifest 的 1600×900。
- Gemini 下載控制回報完成，但檔案沒有出現在專案收件匣或標準 Downloads；嘗試存取 `chrome://downloads/` 被瀏覽器 URL 政策拒絕，不透過其他方式讀取下載區。四張檔案仍待手動匯出，來源/產品條款亦待確認。
- 新增 `prompts/gemini_runs/2026-12-20-hoshino-art.md`，同步 `prompts/gemini_jobs.md`、`assets/import_manifest.json`、`knowledge/plan.md`、`knowledge/decision.md` 與 EXP-0009。輸出維持 `external_pending`。
- 適用範圍：使用者指定同人/既有角色的 AI 參考圖工作流；背景與 CG 仍須按汐見市位置、劇情與相應角色錨點獨立驗收。

## 2026-12-20｜結構化經驗庫、素材收件門檻與 Pages 建置閘門

- 建立 `experience/index.json`、4 張具重用範圍和驗證指令的 EXP 卡，以及經驗庫完整性檢查。
- 新增劇本結構校驗、故事/素材/語音 Schema、15 句 VO 盲測稿、PixAI/Gemini 匯入契約和語音素材 manifest。
- 新增圖片尺寸/比例檢查與語音格式/來源資訊檢查；缺素材以 `external_pending` 或 `planned` 報告，不阻塞網站 build。
- Pages 工作流程在 artifact 前執行 Node 測試與所有資料校驗；`site/` 每次由 `src/` 乾淨重建。
- 發現並修正測試假設和底線檔名驗證問題。驗證指令：`node --test`、`npm run validate:story`、`npm run validate:experience`、`npm run assets:check`、`npm run audio:check`、`npm run build`。
- 適用範圍：原生模組靜態遊戲、結構化劇情資料、需人工權利驗收的外部素材。

## 2026-12-20｜手機冒煙檢查與設定單位修正

- 在 390x844 直向、844x390 橫向瀏覽器視窗操作新遊戲、對話選項、手動存檔、重整續讀與設定；沒有水平溢出或 console error。真機 Safari/Chrome 未測。
- 設定面板將自動播放預設 4 秒顯示成 400 秒；根因是秒數共用百分比乘 100 格式化。已新增 `src/settings.js` 純格式函式和 `tests/settings-format.test.mjs`，並把 `settings.js` 加入 build 必需檔檢查。
- 驗證：`node --test`、story/experience/asset/voice validators、Pages build；正式 URL 尚待首次部署。
- 經驗卡：EXP-0006。適用於多種量綱共存的遊戲設定欄位。

## 2026-12-20｜正式站檢查後修正橫向首頁

- 首次 Pages 成功後檢查 844x390，發現首頁仍採桌面雙欄但第一欄太窄、卡片超高，選單按鈕落到畫面外；app-shell 的 420px min-height 也造成頁面垂直溢出。
- 新增短 landscape media block，改為更均衡的雙欄、縮小卡片間距/字級，並將 app-shell 的最小高度限制回視窗高度。
- 本機 844x390 實測開始/繼續/章節/回憶/設定五顆按鈕皆在首屏內，document scrollWidth/scrollHeight 為 844/390；390x844 portrait 沒有水平溢出。
- 新增經驗卡 EXP-0007；完成本輪後會再次推送並重驗 Pages。
