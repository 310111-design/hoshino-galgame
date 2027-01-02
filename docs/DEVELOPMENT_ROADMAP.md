# 後續開發計畫與優先順序藍圖

規劃日期：2027-01-03  
基準分支：`handoff/confession-story-revision`（Commit `a06221c324b2fb92ed6650db99c59661c7468706`）  
開發原則：維持純 Web 原生架構與日系純愛基調、兼顧舊存檔與語音索引相容、嚴守先測試驗證再合併 `main` 發布之紀律（未經指示絕不推送 `main`）。

---

## 一、短期計畫（Phase 1–2｜交接止血、測試全綠與 P0/P1 修復）

目標：**消除所有阻斷部署的失敗測試與最顯眼的語音／美術硬傷，達到可安全合併發布的基準品質。**

### Phase 1：純程式碼與工具修復（零外部素材依賴，優先度最高）
| 順序 | 任務項目 | 涉及檔案 | 驗收條件 |
| --: | --- | --- | --- |
| 1 | **修復 `confession` CG 錨點、回憶引文與 4 項失敗測試** | `src/gallery.js`、`src/cg-assets.js`、`tests/gallery.test.mjs`、`docs/cg-assets.md` | `node --test` 全數通過（0 fail）；瀏覽器實測 `confession` 節點 17–23 正確顯示告白 CG，回憶鑑賞完整呈現 3 句引文 |
| 2 | **補齊 `assets/vo_script_ja.json` 並加固 `import-fish-voices.mjs`** | `assets/vo_script_ja.json`、`scripts/import-fish-voices.mjs` | 收錄全部 248 條（含 91 條日常）；執行匯入不覆寫遺失日常篇與 `excluded_from_game` 紀錄 |
| 3 | **修正 `main.js` 體驗缺陷**（語音預設音量連動、`autoDelay` 即時生效、開新遊戲保留已解鎖回憶與已讀紀錄且允許改名、開新遊戲重置 `autoPlay`） | `src/main.js`、`tests/progress-state.test.mjs`、`tests/settings-format.test.mjs` | 新增對應單元測試；瀏覽器實測勾選語音即有音量、重開新遊戲不遺失回憶且過渡偏好正確重置 |
| 4 | **修復手機橫向 844×390 與直向 390×844 彈窗／首頁排版** | `src/styles.css`、`src/ui-theme.css` | 844×390 首頁無內部捲軸、地點標籤不壓立繪；暫停選單改雙欄全按鈕首屏可見；390×844 設定頁精簡間距 |
| 5 | **清理季節粒子殘留與強化預覽伺服器** | `src/story.js`（移除 `prologue`/`birthday` 不合時節 `petals`）、`tools/preview.mjs`（補 `.mp3`/`.mp4` MIME 與 `Range`） | `prologue` 盛夏無櫻花瓣；本機預覽音檔回傳正確 `audio/mpeg`／`video/mp4` |
| 6 | **清理未上線 13.15 MB 孤兒 BGM 與過時文件數據** | `src/assets/audio/bgm/hoshino-sea-theme.mp4`、`README.md`、`RUNBOOK.md`、`knowledge/plan.md`、`docs/audio-assets.md` | 建置產物體積立減 13 MB 以上；全站文件數字統一為實測值 |

### Phase 2：關鍵語音補錄與首頁立繪修復（操作已登入 Fish Audio / 美術處理）
| 順序 | 任務項目 | 工具／依據 | 驗收條件 |
| --: | --- | --- | --- |
| 1 | **補錄 `confession:13`、`confession:28` 新版語音**，並一併重錄誤譯的 **`habit:14`** | Fish Audio「星野」/ Drama 3 | 3 條 MP3 品質聽檢通過、覆蓋匯入、`audio-manifest.js` 恢復完整 **248/248** 映射、`npm run audio:check` 通過 |
| 2 | **人工聽檢 `first-date:18` 與 `movie-date:1`**（並抽檢其餘 `match_score < 0.85` 條目） | 本機音訊播放 | 確認無句尾截斷；若有截斷則一併重錄 |
| 3 | **修復首頁星野立繪 `hero.webp` 去背半透明穿透瑕疵** | 精準遮罩重製去背或 Gemini 重繪 | 在 1920×1080 與 844×390 首頁深淺背景下目視確認腿部與髮尾無背景穿透，更新 `runtime_manifest.json` 與雜湊 |

---

## 二、中期計畫（Phase 3｜視覺沉浸感升級與關鍵缺口補完）

目標：**以商業日系視覺小說標準補齊最影響情感張力的美術缺口與閱讀體驗，顯著拉升整體質感。**

1. **補製最具情感收束力的 3 張主線 CG**（使用已登入 Gemini 付費帳號，嚴格遵守原作參考與金藍異色瞳規範；**不恢復已主動移除的 `habit` 與 `festival` CG**）：
   - `christmas`（聖誕雪夜夕映坂把冰涼的手放進主角口袋旁）
   - `ending`（一年後春日黃昏夕映坂，星野伸手、兩人自然握住）
   - `movie`（暮雨咖啡陰天窗邊，熱可可旁將手輕放在一起）
2. **補齊關鍵場景與服裝一致性美術**：
   - 新增「秋日陰天無裝飾教室」替換 `quiet-after-school` 的文化祭彩球教室（消除最明顯的背景出戲）。
   - 重製或修正序幕 CG `road-familiar-slope.jpg` 為夏季短袖制服，消除與 `summer.webp` 立繪的季節衝突。
   - 修正 `classroom-summer.webp`（統一左窗右門空間方向）與 `yuuei-slope-autumn.webp`（補回海灣與右側護欄地標）；補製「冬日晴天教室」。
3. **為秋季私服 `autumn-casual` 建立表情差分**：
   - 至少補齊 5 種核心表情（`neutral`/`smile`/`shy`/`tease`/`happy`），改善 `first-date` 與 `movie-date` 兩大戀愛約會章全程無表情變化的痛點。
4. **核心閱讀與演出體驗強化**：
   - 對話框加入「重聽本句語音」小按鈕；回憶鑑賞「那一天的話」點擊可重播對應日文配音。
   - 場景背景切換、CG 出現與立繪切換加入柔和的 250–300ms 淡入淡出過場（尊重 `prefers-reduced-motion`）。
   - 優化 844×390 手機橫向 CG 展示模式（CG 出現時提供半透明浮動對話框或切換隱藏對話框鈕，解決左右 57% 黑邊過小問題）。
   - 章節選擇頁加上「已完成／未讀」標記；4 首四季 BGM 由 `.mp4` 轉純音訊格式（`.mp3`/`.m4a`）將網頁靜態資源體積壓縮約 15 MB 以上。

---

## 三、長期計畫（Phase 4｜劇本精緻化、聲音演出擴充與正式公開準備）

目標：**將作品打磨至可長久收藏與安心公開分享的完整版水準。**

1. **10 篇日常補篇去模板化潤稿（需待您核准改稿方向後執行）**：
   - 打破固定 19 節點同構公式：把突兀穿插在面對面對話中間的 LINE 訊息移至回家後或改為自然對白。
   - 調整 `valentines-chocolate` 關係語氣（符合已交往半年情境）、修正 `memory-book-blank` 星期日上課錯誤並串聯生日回憶冊、調降日常篇「五分鐘」與「清單／留白」說教頻率。
   - 適度擴充略顯單薄的 `march`（目前僅 8 節點），讓終章前的情緒過渡更飽滿。
   - 同步規劃改動台詞的 Fish Audio 日文語音更新。
2. **環境音（Ambient）與擬真 SE 導入**：
   - 為海邊（浪聲）、雨天（雨聲）、夏日祭典（遠處煙火與蟬鳴）、咖啡廳（輕微杯碟氛圍）與紙頁翻動（生日回憶冊）導入低音量可切換環境音，取代現有單調正弦波合成音。
3. **進階美術與系統擴充**：
   - 補齊剩餘 2 個回憶錨點 CG（`ordinary`、`march`），並評估為通關後主選單加入專屬標題變化。
   - 評估將五套立正站姿分層立繪升級為更自然的微側身／手部互動姿勢，或於取得合法 Live2D 資源後再行整合。
4. **全量聽檢、真機實測與公開授權核實**：
   - 完成 248 條日文語音與 4 首 BGM 的逐條人工聽檢，建立正式驗收紀錄。
   - 於真實 iPhone Safari、Android Chrome 與 iPad 完成全流程與觸控手勢實測。
   - 核實 Gemini 付費方案、Fish Audio 方案與非商業同人二創發布規範，完成權利註記與免責聲明定稿。

---

## 四、每次迭代固定發布閘門（Release Checklist）

任何批次在合併 `main` 觸發 GitHub Pages 自動部署前，均須滿足以下 6 項閘門：
1. `node --test` 全數通過（0 fail）
2. `validate:story`、`validate:experience`、`assets:check`、`audio:check`、`validate-runtime-assets` 全數通過
3. `npm run build` 乾淨建置成功且無未引用的巨型孤兒檔案
4. 本機瀏覽器實測確認受影響章節、存讀檔、語音與手機直橫向（390×844、844×390）無回歸
5. 同步更新 `docs/`、`README.md`、`RUNBOOK.md`、`knowledge/plan.md` 與經驗庫 `experience/`
6. 取得專案負責人明確指示後，方得合併並推送 `main` 部署正式站。
