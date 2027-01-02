# 專案交接與技術架構說明｜《與星野同行｜一起走過四季》

審查基準日期：2027-01-03  
專案來源：`https://github.com/310111-design/hoshino-galgame`  
正式線上版（`main`）：`https://310111-design.github.io/hoshino-galgame/`  
審查分支：`handoff/confession-story-revision`（Commit `a06221c324b2fb92ed6650db99c59661c7468706`）  
比對對象：`origin/main`（Commit `f5e0b998e473753819bef301d0b5b639500640e5`）

---

## 一、專案定位與實測規模基準

《與星野同行｜一起走過四季》是一款非商業、純網頁運行的日系校園戀愛視覺小說，以「小鳥遊星野」與玩家主角在架空海灣城市「汐見市」共度一年四季為主題。作品採單一線性主線（無好感度數值、無多結局）、繁體中文字幕搭配日文角色配音，並支援玩家自訂姓名（`{{player}}`）。

以下數據係直接掃描最新原始碼與實體素材檔案重新統計，**不沿用舊文件殘留數字**：

| 項目 | 實測數量 | 實際來源檔案 / 目錄 |
| --- | ---: | --- |
| 劇情章節 | **25 章** | `src/story.js`（1 序幕 + 14 主線 + 10 日常補篇） |
| 劇情節點 | **567 節點** | `src/story.js`（59 `scene`、428 `line`、32 `message`、21 `choice`、15 `memory` 等） |
| 回憶錨點（`MEMORIES`） | **15 個** | `src/story.js`（僅存在於原 15 章；10 篇日常篇未設回憶錨點） |
| 場景背景圖（`.webp`） | **37 張** | `src/assets/backgrounds/`（35 張接入劇情、2 張備用，**0 個場景落回 CSS 備援**） |
| 角色立繪（`.webp`） | **9 張** | `src/assets/portraits/`（5 套分層服裝 + 3 套單張獨立服裝 + 1 張首頁立繪 `hero.webp`） |
| 表情圖層（`.webp`） | **18 張** | `src/assets/portraits/faces/`（劇本實際使用 9 種、`soft` 映射至 `neutral`，10 種備用） |
| 劇情／鑑賞 CG | **9 張** | `src/assets/cg/`（覆蓋 8 個回憶錨點；生日篇含晴天正文版與雪夜 `galleryOnly` 版） |
| UI 紋理素材 | **1 張** | `src/assets/ui/notebook-paper.webp`（彈窗紙張底紋） |
| 背景音樂（BGM, `.mp4`） | **5 首** | `src/assets/audio/bgm/`（4 首四季上線、1 首舊曲 `hoshino-sea-theme.mp4` 13.15 MB 未上線） |
| 日文角色語音（`.mp3`） | **246 條在播** | `src/audio-manifest.js`（全劇應發聲星野台詞實為 **248 條**；**2 條待重錄** `confession:13`/`28`；另有 2 條生日 LINE 舊音檔已標為 `excluded_from_game` 並刪除） |
| 總計靜態資源體積 | **約 66.71 MB** | 詳見 `docs/ASSET_AUDIT.md`（其中 BGM 佔 32.80 MB、VO 佔 20.21 MB） |

---

## 二、Git 分支狀態與交接差異

### 1. 遠端分支概況
- `origin/main`：`f5e0b99`（最後一次部署至 GitHub Pages 的版本，**不含** `confession` 改稿）
- `origin/handoff/confession-story-revision`：`a06221c`（最新交接分支，領先 `main` **1 個 Commit**）
- 歷史分支：`origin/fix/background-asset-count`、`origin/fix/wisteria-crossroads-spring-dusk`（均已整併或過時）

### 2. `a06221c` 與 `main` 的精確差異（6 個檔案，+42 / -44 行）
1. `src/story.js`：修訂 `confession` 章節摘要、多段旁白／主角台詞／星野表情，以及星野台詞 `confession:13`、`confession:28` 與 `memory("confession", ...)` 說明；保留原有 30 個節點與順序、3 個場景與 2 個告白選項。
2. `src/audio-manifest.js`：解除 `confession:13` 與 `confession:28` 的舊語音播放映射（在播數由 248 降為 246）。
3. `assets/vo_script_ja.json`：將 `confession:13` 與 `confession:28` 更新為新版日文台詞。
4. `assets/fish-audio-production.json`：將 `confession:13` 與 `confession:28` 狀態改為 `planned`，記錄 `superseded_file` 與 `superseded_spoken_text`。
5. `docs/audio-assets.md` 與 `docs/iterations.md`：記錄改稿與交接事項。

> **關鍵交接缺口**：此 Commit **未同步更新** `src/gallery.js`、`src/cg-assets.js`、`tests/gallery.test.mjs` 與 `docs/cg-assets.md`，導致新版 `confession` 劇情下告白 CG 完全無法顯示、回憶引文缺漏，且 `node --test` 出現 4 項失敗（會直接阻斷 CI）。

---

## 三、系統與前端程式碼架構

專案採零外部前端框架依賴的原生 HTML5 / CSS3 / ES Modules 設計，僅於 `src/vendor/pixi.min.mjs` 內建一份 PixiJS 供動態載入粒子效果使用。

```mermaid
flowchart TD
  HTML["src/index.html"] --> MAIN["src/main.js（主引擎 / 狀態 / 介面 / 音訊調度）"]
  HTML --> PE["src/scene-particles-entry.js"]
  PE --> SP["src/scene-particles.js（PixiJS 粒子 + CSS 備援）"]
  MAIN --> STORY["src/story.js（25章 / 567節點 / 15回憶）"]
  MAIN --> PS["src/progress-state.js（安全 Storage / 重玩隔離）"]
  MAIN --> SET["src/settings.js（設定值格式化 / 字級範圍）"]
  MAIN --> BG["src/background-art.js（場景選圖 / 防閃現預載）"]
  MAIN --> PT["src/portrait.js（分層與單張立繪 / 表情合成）"]
  MAIN --> GAL["src/gallery.js（CG 觸發 / 回憶鑑賞 / 燈箱）"]
  GAL --> CG["src/cg-assets.js（CG 變體與台詞錨點）"]
  MAIN --> AM["src/audio-manifest.js（4季 BGM + 246 VO 路徑）"]
  MAIN --> RA["src/recorded-audio.js（交叉淡化 / VO 預載 / 播放追蹤）"]
```

### 各核心模組職責與引用細節

| 檔案 | 行數 | 核心職責與設計特點 |
| --- | ---: | --- |
| `src/main.js` | 1,248 | 遊戲狀態機（`progress`、`settings`、`activeRun`、`replayMode`）、DOM 渲染、逐字顯示、自動閱讀計時器、已讀跳過與未讀確認、存讀檔與舊版章節索引遷移（`STORY_DATA_VERSION = 3`）、鍵盤快捷鍵（`Enter`/`Space`/`A`/`H`/`Escape`）、Web Audio API 合成備援音樂與點擊／通知音效。 |
| `src/story.js` | 719 | 以純函式 helper（`scene`/`h`/`p`/`thought`/`n`/`msg`/`choose`/`memory`/`chapter`）宣告全部劇本，並匯出 `STORY`、`MEMORIES`、`GAME_COPY`。 |
| `src/background-art.js` | 278 | `selectBackgroundArt(scene, chapter)` 依章節、地點、季節、月份、時段與天氣決定背景 ID；`renderBackgroundArt()` 透過序號防競態（`sequence`）、預載＋`image.decode()`（含 1 秒 decode 寬限與 8 秒載入逾時）與 `data-scene-loading="true"` 遮罩防止切換場景時閃現舊圖。 |
| `src/portrait.js` | 169 | `portraitForNode()` 由章節與節點索引即時推導服裝與表情（不寫入存檔）；5 套分層服裝以 SVG `<image>` 疊加 `1024×2020` 身體與 `(384, 262, 256×250)` 臉部表情圖層；3 套單張獨立服裝（`autumn-casual`/`spring-casual`/`beach-barefoot`）使用 `832×1248` 完整圖且不疊表情。 |
| `src/gallery.js` | 301 | 以台詞字串錨點（`start`/`end`/`fromText`/`throughText`）決定 CG 顯示區間，確保增刪節點或舊存檔不會錯位；並負責回憶鑑賞格線、季節篩選、台詞引用與全幅無障礙燈箱（含焦點陷阱）。 |
| `src/recorded-audio.js` | 316 | 管理 BGM 420ms 交叉淡化、世代號防競態（`musicGeneration`、`voiceGeneration`）、最多 3 筆語音預載快取（LRU 釋放）、以及 `createSpeechTracker()` 追蹤瀏覽器 TTS 狀態以配合「語音播完再接下句」。 |
| `src/progress-state.js` | 81 | 提供 `readStoredState`／`writeStoredState` 安全包裹（可注入假 storage 測試配額或損壞 JSON）及 `persistMainRun`/`createSaveSlot`/`restoreSaveSlot` 隔離章節重玩不汙染主線存檔。 |
| `src/scene-particles.js` | 177 | 監聽 `#scene-effect` class、`#stage[data-scene-art]`、`#game-screen[hidden]` 與視窗縮放，按需動態 `import("./vendor/pixi.min.mjs")`；若 WebGL 不可用或系統開啟 `prefers-reduced-motion` 則自動降級或停止。 |
| 樣式表（5 檔） | 868 | `styles.css`（基底版型與響應式）、`background-art.css`（37 張背景 CSS 映射與特判遮蔽）、`portrait.css`、`gallery.css`、`ui-theme.css`（海濱筆記本紙張主題與高對比配色）。 |

---

## 四、存檔與相容性機制

所有持久化資料皆儲存於目前瀏覽器 origin 的 `localStorage`（無雲端同步）：
- `hoshino-galgame-progress-v1`：記錄 `started`、`playerName`、`storyDataVersion`（目前為 `3`）、`skipChapterTransitions`、`unlockedChapters`、`completedChapters`、`unlockedMemories`、`readKeys`（上限 4,000 筆）、`mainRun`（含 `chapterIndex`、`nodeIndex`、`injected`、`history` 上限 900 筆）與 `complete`。
- `hoshino-galgame-saves-v1`：6 個欄位（`slot-1` ~ `slot-5`、`quick`），每筆存檔帶 `storyDataVersion`、`label`、`date`、`savedAt` 與 `run` 複本。
- `hoshino-galgame-settings-v1`：音樂／音效／語音音量、字級（0–2）、文字速度、自動播放間隔、`autoPlay`、`voiceEnabled`、`waitForVoice`、`motion`。

### 存檔遷移與相容性規則
- 既有存檔若 `storyDataVersion < 3`，載入時會依 `LEGACY_CHAPTER_ORDER`（舊 15 章順序）查出章節 ID，重新對應至新版 25 章陣列索引，確保舊玩家存檔不會因新增 10 篇日常而錯跳章節。
- **重要相容性提醒**：語音鍵（`chapterId:nodeIndex` 與 `chapterId:nodeIndex:optionIndex`）直接綁定 `nodes` 陣列索引，因此在修改現有章節時，**嚴禁任意增刪改動節點順序**（否則需同步重對全章語音鍵與實體檔名）。
- **已發現的存檔體驗缺陷**：`beginNewGame()` 直接執行 `progress = structuredClone(defaults)`，雖然正確重置了 `skipChapterTransitions`，卻連帶清空了玩家先前解鎖的 `unlockedMemories`、`completedChapters` 與 `readKeys`（詳見 `docs/QA_REPORT.md` P1-4）。

---

## 五、技術品質審查發現（架構、效能、維護性與工具鏈）

### 1. 優點（應持續保留）
- **競態防護極佳**：`background-art.js`（`sequence`）、`portrait.js`（`seq`）、`gallery.js`（比對當前 frame）、`recorded-audio.js`（`musicGeneration`/`voiceGeneration`）全面導入世代序號檢查，快速連點或跳過時不易出現舊圖／舊音倒灌。
- **降級與無障礙設計完善**：`localStorage` 失效有非阻塞提醒；圖片／PixiJS／語音皆有安全 fallback；對話框與彈窗具備 `aria-live`、`aria-pressed`、`aria-valuetext` 與 Tab 鍵焦點循環。
- **資料校驗完整**：具備 5 支獨立校驗腳本與 16 個測試檔（85 項測試），已整合進 GitHub Actions 部署閘門。

### 2. 技術債與潛在缺陷
1. **匯入腳本存在資料覆寫陷阱（高風險）**：`scripts/import-fish-voices.mjs --apply` 僅讀取 `assets/vo_script_ja.json`（目前僅含 157 條主線/生日篇）並覆寫整份 `assets/fish-audio-production.json`；若直接執行將抹除 91 條日常篇與 2 條 `excluded_from_game` 紀錄。
2. **本機預覽伺服器缺音訊 MIME 與 Range 支援**：`tools/preview.mjs` 的 `mime` 表未包含 `.mp3` 與 `.mp4`，導致瀏覽器實測時所有語音回傳 `application/octet-stream`，且不支援 `Range` 請求，頻繁切歌時易產生 `net::ERR_ABORTED`。
3. **BGM 體積過大且打包未上線巨檔**：`src/assets/audio/bgm/` 5 個 `.mp4` 合計 **32.80 MB**（含未上線且內含 1024×1024 影片軌的 `hoshino-sea-theme.mp4` 達 **13.15 MB**），每次建置都全數複製進 `site/` 推送至 Pages。
4. **圖片快取無上限釋放機制**：`background-art.js` 與 `portrait.js` 的模組級 `imageCache`（`Map`）只增不減；以目前 37 背景 + 27 立繪/表情總計僅約 10 MB 尚屬安全，但若日後擴充至上百張高解析 CG／差分，建議改為 LRU 上限控管。
5. **程式碼與樣式表殘留死碼**：
   - `src/main.js` 匯入 `GAME_COPY` 未曾使用；`defaultSettings.motion` 無對應 UI 與邏輯讀取；`liveAudio` 陣列只寫未讀（Web Audio 短音效結束後已自動移除，但陣列本身無作用）。
   - `src/styles.css` 仍保留舊版鑑賞樣式 `.gallery-grid`、`.memory-card`、`.memory-view`、`.memory-art`（已由 `gallery.css` 取代），以及 `story.js` 未使用的 `.scene-home`、`.scene-autumn` 規則。
6. **測試與建置實況**：
   - `node --test`：**80 通過 / 4 失敗 / 1 略過**（4 失敗皆為 `tests/gallery.test.mjs` 的 `confession` 錨點失配；1 略過為選用的 `BACKGROUND_STAGING_DIR` 本機原檔檢查）。
   - `node scripts/validate-story.mjs`：通過（25 章 / 567 節點 / 24 時序主線章節）。
   - `node scripts/validate-experience.mjs`：通過（21 張經驗卡）。
   - `node scripts/import-assets.mjs --check`：通過（舊 PNG 收件工單 0 ready / 6 external_pending）。
   - `node scripts/validate-voice-manifest.mjs`：通過（盲測清單 15 筆 pending；Fish Audio 246/250 登錄，248 pending rights review）。
   - `node scripts/validate-runtime-assets.mjs`：通過（74 項圖片資產雜湊、尺寸與參照一致）。
   - `node tools/build-site.mjs`：通過（由 `src/` 乾淨建置 `site/`）。

---

## 六、CI/CD 與部署流程注意事項

- Workflow 位於 `.github/workflows/deploy-pages.yml`，在 `push` 至 `main` 或手動 `workflow_dispatch` 時觸發。
- 部署前會依序執行 `npm test` → `validate:story` → `validate:experience` → `assets:check` → `audio:check` → `npm run build` → 上傳 `site/` artifact → 發布 GitHub Pages。
- **提醒**：目前 `handoff/confession-story-revision` 的 `npm test` 有 4 項失敗，在修復 `confession` CG 錨點並確保所有驗證全綠前，**不可合併推送至 `main`**。
