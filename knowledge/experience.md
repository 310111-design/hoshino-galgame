# 經驗庫總覽｜小鳥遊星野篇 Galgame

經驗庫版本：1.2
機器索引：`experience/index.json`  
驗證指令：`npm run validate:experience`

## 運作規則

修改引擎、劇情契約、素材匯入或權利標記之前，先按領域檢索對應 `EXP-*` 卡；修復或完成研究後，新增/更新卡片和索引，再更新本文件與 `knowledge/plan.md`。只收錄附驗證證據、限制和未來可用範圍的可重用結論。

卡片必填 `id`、`domain`、`title`、`date_verified`、`status`、`context`、`symptom_or_risk`、`root_cause`、`solution_and_guardrail`、`verification`、`reusable_scope`。`superseded` 條目必須有 `superseded_by`。機器資料格式見 `schemas/experience-card.schema.json`。

## 快速檢索

| ID | 領域 | 標題 | 狀態 | 驗證日期 | 關聯檔案 |
|---|---|---|---|---|---|
| EXP-0001 | story_consistency | 純線性主線與章節重玩存檔隔離 | active | 2026-12-20 | `knowledge/system.md`、`src/main.js`、`src/progress-state.js`、`tests/progress-state.test.mjs` |
| EXP-0002 | engine_ui | 續讀時由已消耗場景還原目前背景 | active | 2026-12-20 | `src/main.js`、`src/story.js`、`tests/story-validation.test.mjs` |
| EXP-0003 | engine_ui | 窄螢幕閱讀列採雙列排版並避免日期重複 | active | 2026-12-20 | `src/styles.css`、手機手動驗收待重跑 |
| EXP-0004 | engine_ui | Pages 輸出目錄每次乾淨重建並驗必需素材 | active | 2026-12-20 | `tools/build-site.mjs`、workflow |
| EXP-0005 | research | 工具/SDK 頁面可用性不等於素材發布權利已確認 | needs_recheck | 2026-12-20 | `experience/research_snapshots/2026-12-20-platform-and-licensing.md` |
| EXP-0006 | engine_ui | 設定顯示值沿用實際單位，不套用百分比轉換 | active | 2026-12-20 | `src/settings.js`、`tests/settings-format.test.mjs` |
| EXP-0007 | engine_ui | 短螢幕橫向首頁採緊湊雙欄並移除最小高度溢出 | active | 2026-12-20 | `src/styles.css`、844x390/390x844 手動驗收 |
| EXP-0008 | engine_ui | Pages 部署需核對提交、Actions 與正式站存檔續讀 | active | 2026-12-20 | `.github/workflows/deploy-pages.yml`、`knowledge/plan.md` |
| EXP-0009 | art_live2d | 既有角色參考圖鎖定 Gemini 生成辨識度 | active | 2026-12-20 | `prompts/gemini_jobs.md`、`assets/import_manifest.json` |
| EXP-0010 | research | 生成內容不主張所有權不等於取得參考圖權利 | active | 2026-12-20 | `knowledge/decision.md`、`experience/research_snapshots/2026-12-20-platform-and-licensing.md` |
| EXP-0011 | art_live2d | Gemini 圖片可見不代表已匯出到專案 | active | 2026-12-20 | `knowledge/decision.md`、`assets/import_manifest.json` |
| EXP-0012 | story_consistency | 劇本鎖定日期後同步世界觀大綱 | active | 2026-12-20 | `knowledge/story.md`、`src/story.js` |
| EXP-0013 | art_live2d | 原作圖作身份主錨點並設相似度驗收 | active | 2026-12-20 | `prompts/gemini_jobs.md`、`knowledge/art.md` |
| EXP-0014 | engine_ui | 對話字級提供可保存的三段縮放 | active | 2026-12-20 | `src/main.js`、`src/settings.js`、`src/styles.css`、`tests/settings-format.test.mjs` |
| EXP-0015 | engine_ui | localStorage 失敗時回退並給出非阻塞提醒 | active | 2026-12-20 | `src/main.js`、`src/progress-state.js`、`tests/progress-state.test.mjs` |
| EXP-0016 | engine_ui | 回憶 CG 依台詞定位並沿用既有解鎖 | active | 2026-12-20 | `src/gallery.js`、`src/main.js` |
| EXP-0017 | engine_ui | 非同步載圖時避免舊場景與佔位立繪閃現 | active | 2026-12-20 | `src/background-art.js`、`src/portrait.js`、`src/cg-assets.js` |
| EXP-0018 | art_live2d | 將 Gemini 雨季與海濱步道背景接到相符場景 | active | 2026-12-23 | `src/background-art.js`、`assets/runtime_manifest.json`、`docs/background-art.md` |
| EXP-0019 | audio_vo | 匯入多個 Fish Audio 音色並保留逐句來源 | active | 2026-12-25 | `scripts/import-fish-voices.mjs`、`assets/fish-audio-production.json` |
| EXP-0020 | audio_vo | 用 Gemini 生成並接入首支 BGM | active | 2026-12-25 | `src/recorded-audio.js`、`assets/gemini-bgm-production.json`、`docs/audio-assets.md` |
| EXP-0021 | art_live2d | 初識教室 CG 沿用既有回憶錨點接入正文 | active | 2026-12-25 | `src/cg-assets.js`、`assets/runtime_manifest.json`、`docs/cg-assets.md` |

卡片位於 `experience/engine_ui/`、`experience/story_consistency/`、`experience/research_snapshots/`、`experience/art_live2d/` 及 `experience/audio_vo/`。驗證器檢查索引內卡片檔案、唯一 ID、欄位、日期、狀態和 reusable scope。

本輪實測設定頁時發現 4 秒被錯標為 400 秒，已把百分比、秒數與文字速度拆成純格式函式，並以測試鎖定輸出（EXP-0006）。

部署後視覺檢查發現桌面格線套用到 844x390 的橫向手機，使首頁選單超出視窗；新增短高度 landscape 專屬雙欄版型後，五顆按鈕皆回到首屏可見範圍（EXP-0007）。

正式發布驗收時，需把 Actions 成功、所部署的提交 SHA 和公開網址上的實際遊玩結果一併對上；只有 Actions 綠燈不足以證明玩家端的資源與本機存檔正常。2026-12-20 已確認 `d5c8a8f` 的正式站桌面開局/推進/存檔續讀，`fc35cf5` 的首頁與 `progress-state.js` 回應 HTTP 200，`1a23274` 的 run #6 成功且新版 `story.js` HTTP 200（EXP-0008）。

生成圖片先在瀏覽器中確認可讀並實際匯出，再採用正確輸出原檔；同名下載檔不保證對應目前 Gemini 對話。用於背景時保持原生比例，並依章節、地點、天候和時段接線；素材尺寸或雜湊與 runtime manifest 不符時不可發布（EXP-0018）。

章節重玩安全除了人工回到主線確認，也要把「是否允許寫入」拆成可測的純狀態操作；本輪以 `persistMainRun`、`createSaveSlot`、`restoreSaveSlot` 鎖定主線游標與手動欄位隔離，並由建置契約確保新模組會進 Pages（EXP-0001）。

企劃限定的語氣選項應在資料校驗時拒絕未知欄位，否則未來可能悄悄加入路線、好感度或結局旗標；目前全劇 21 個選擇節點、42 個選項只使用 label/text/speaker/expression，`validate-story` 會阻擋分支欄位（EXP-0001）。

場景連續性需同時核對內文移動、當前 `scene` 與 `memory.background`：三月收尾原本已說沿路回家，卻仍停在公園背景；在回家台詞前切至夕映坂，並將回憶背景設為 road，劇情文字不變（EXP-0002）。

只用文字或僅寬鬆列出角色特徵時，Gemini 可能生成相似色系但無法讓玩家辨識為同一角色。首輪已附原作遊戲立繪，但使用者仍指出整體不像；故視覺參考必須是主要身份/比例錨點，並設相似度退件門檻。AU 立繪未驗收前不得用來當 CG 第二參考；原圖不得進 Repository，輸出權利未確認前保持 `external_pending`（EXP-0009、EXP-0013）。

查核 Gemini 輸出權利時，Google 現行 Terms 說不主張原創生成內容的所有權，但同頁也要求上傳者有權提供輸入內容、並限制未經允許使用他人內容；Gemini 的 Prohibited Use Policy 禁止侵害他人智慧財產。這些平台條文沒有替 Blue Archive 參考立繪或其衍生角色圖授權。故每張含星野的圖都保留同一身份參考流程，同時維持產圖 `external_pending`，直到輸入圖與公開發布權利逐項確認（EXP-0010）。

即使直接附了 Hoshino 遊戲立繪，首輪 Gemini AU 立繪仍未達到使用者要求的辨識度。逐項比對顯示提示雖列出髮色/髮束/眼神，卻沒有把原圖定為主要身份錨點，也沒有設定不相似退件標準。現已加上原作圖優先、比例/臉髮/眼神檢核、拒絕 Q 版偏差，以及只有通過人工驗收的 AU 圖才可當 CG 第二參考；修訂提示尚待 Gemini 實際生成及玩家檢視（EXP-0013）。

Gemini 圖片在對話中可見，燈箱也有下載選項，但下載事件和自動化 UI 操作均逾時，素材檢查仍為 0 ready/4 pending。每次都要確認檔案實際到達收件匣後才能記錄尺寸或匯入；逾時時保留對話讓使用者手動匯出，不能從隱藏下載區繞行（EXP-0011）。

2026-12-25 初識教室 CG 在燈箱下載後以 `downloadMedia()` 確認匯出檔落地，並核對原生尺寸與 SHA-256；它沿用既有 `classroom` cue 進正文和鑑賞，不新增存檔欄位。生成圖的公開權利仍保持 pending（EXP-0021）。

桌機/手機的對話 CSS 字級原本是固定的響應值，不受遊戲設定控制。本輪加入小/標準/大三段檔位，normalize 函式把值約束在 0–2，輸入標籤與 `aria-valuetext` 使用同一中文名稱；遊戲對話、LINE 訊息與歷史回顧分別設定桌機/窄螢幕字級。單元測試已通過，觸控視窗和長文字版面仍需真瀏覽器驗收（EXP-0014）。

進度與設定讀寫錯誤原先都只靜默回退，可能讓玩家不知道本輪資料無法保存。現在安全讀寫 wrapper 可注入失效 storage 作單元測試；遇到錯誤回傳預設狀態並顯示一次可關閉的無障礙提醒，遊戲仍可繼續閱讀。錯誤模式單元測試已補；禁用儲存的瀏覽器介面驗收待後續（EXP-0015）。

主線日期鎖定後，早期世界觀文件中的「年份待定」會變成錯誤依據。本輪逐項對照 `src/story.js` 的 15 章日期與場景順序，將 2027-07-02 序幕、2027-04-08 至 2028-04-07 主線和 2028-01-23 生日日期回填 `knowledge/story.md`；真實日本校曆和星期仍另列待查（EXP-0012）。

## 最新研究快照

2026-12-20 已查 GitHub Pages、MDN localStorage、Live2D Cubism SDK、Google Generative AI Terms、ElevenLabs Terms 及 PixAI 頁面。PixAI 本次只回傳產品 shell；所查 Azure 文件是 Speech-to-text 而非 TTS 授權頁，所以這些權利仍待重查，不據此判定可發布。詳見 `experience/research_snapshots/2026-12-20-platform-and-licensing.md`。來源頁面和服務方案可能變更，公開/商用前需再次確認。

## 既有製作觀察

### E-001：全年時間線需要可追蹤錨點

- 日期：2026-12-20。星野 1 月 23 日生日、春季初識、夏初熟悉序幕和生日後日常須在同一時間線排列。
- 採用做法：序幕回溯後，主線自 2027-04-08 依序前進至 2028-04-07；生日固定 2028-01-23，生日後只安排日常收尾。
- 驗證/限制：`npm run validate:story` 檢查 14 個主線章節日期遞增及生日日期；日本實際校曆與假期仍需人工查核。
- 適用範圍：章節大綱、CG 排程、服裝季節、生日事件及片尾演出。

### E-002：序幕保留熟悉感，同時完整交代初識

- 日期：2026-12-20。直接由初識開始會延後熟悉感；只從熟悉期開始則漏掉初識。
- 採用做法：先以夏初熟悉場景開場，再回到春季初識，之後按時序前進。
- 驗證/限制：`src/story.js` 的序幕和主線順序已由資料校驗；轉場節奏與避免劇透仍需人工文案驗收。
- 適用範圍：序章、開場短片及玩家對角色關係的第一印象。

## 新增經驗卡模板

複製 `experience/` 下符合領域的 JSON 卡，分配下一個不重複的 `EXP-XXXX`；寫清適用範圍與可重跑驗證指令，執行 `npm run validate:experience` 後才更新本索引。
