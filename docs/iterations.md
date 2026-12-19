# 迭代紀錄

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
