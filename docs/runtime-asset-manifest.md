# 網站實際素材清單

`assets/runtime_manifest.json` 記錄依使用者要求隨網站使用或備用的現有生成圖：背景、首頁與劇情立繪、表情、CG 及 UI 圖。每項列出實際檔案、用途、來源描述與來源雜湊、原生尺寸、處理方式、輸出尺寸和雜湊。表情和服裝來源的原生尺寸是整張設定表，並非單格或單人的原生尺寸；放大不會增加原始細節。

這份清單與 `assets/import_manifest.json` 的既有 PNG 收件工單分開。收件工單仍有待處理狀態，不應說成本次 WebP 已通過該匯入流程。`use_decision: user_requested` 紀錄使用者要求使用，不等於權利方授權；`rights_status: pending` 與 `review_status: not_verified` 保留尚待核對的事實。

執行 `node scripts/validate-runtime-assets.mjs` 或 `node --test tests/runtime-assets.test.mjs`，檢查檔案清單與來源欄位、尺寸、雜湊、劇情及首頁 CSS 背景、CG 列表、首頁角色圖及劇情可選角色圖片的引用。檢查會掃描素材目錄，增加新圖時必須補對應紀錄，不依賴固定總數。這是資料與檔案完整性檢查，不能代替人工美術驗收或權利確認。

新增或替換圖片時，記錄真實來源檔及原生尺寸、處理過程和輸出雜湊，更新清單後再執行檢查。只有真的取得權利證據或完成驗收時才能填相應 evidence 並變更狀態。各批更詳細的生成與限制紀錄見 `docs/background-art.md`、`docs/portrait-provenance.md`、`docs/cg-assets.md` 及 `docs/ui-art.md`。
