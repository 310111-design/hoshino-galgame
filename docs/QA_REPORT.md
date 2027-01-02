# 全面遊戲品質審查與 QA 驗收報告

驗收日期：2027-01-03  
驗收分支：`handoff/confession-story-revision`（Commit `a06221c324b2fb92ed6650db99c59661c7468706`）  
驗收環境：Windows 11 / Node.js v26.13.1 / 本機預覽伺服器 `http://127.0.0.1:4173/`（獨立沙盒瀏覽器環境，未更動使用者正式存檔）  
驗收範圍：自動化測試與校驗腳本全跑 + 主線核心系統功能矩陣 + **全部 25 章逐章實際遊玩** + **5 種解析度 UI/視覺審查**

---

## 一、自動化測試與校驗執行結果

| 驗證指令 | 結果 | 詳細統計 / 說明 |
| --- | :---: | --- |
| `node --test` | ❌ **失敗** | 85 項測試：**80 通過、4 失敗、1 略過**（略過項為需設 `BACKGROUND_STAGING_DIR` 的本機候選圖檢查） |
| `node scripts/validate-story.mjs` | ✅ 通過 | 25 章、567 節點、24 個時序遞增主線章節 |
| `node scripts/validate-experience.mjs` | ✅ 通過 | 21 張索引經驗卡有效 |
| `node scripts/import-assets.mjs --check` | ✅ 通過 | 舊收件工單：0 ready、6 `external_pending` |
| `node scripts/validate-voice-manifest.mjs` | ✅ 通過 | 盲測清單 15 筆 pending；Fish Audio **246/250** 音檔已登錄、248 筆待授權審查 |
| `node scripts/validate-runtime-assets.mjs` | ✅ 通過 | 74 項圖片資產之來源、尺寸、SHA-256 與 CSS/JS/HTML 引用一致 |
| `node tools/build-site.mjs` | ✅ 通過 | 成功由 `src/` 乾淨建置 `site/` 並檢驗 9 項必要檔案 |

### 4 項失敗測試明細（全數集中於 `tests/gallery.test.mjs`）
1. `every saved memory has one chapter cue with real story anchors and quotes`（`tests/gallery.test.mjs:12`）— `confession: ordered cue anchors exist` 失敗
2. `story art appears only during its anchored moment and is derived from the cursor`（`tests/gallery.test.mjs:24`）— `getCGForNode` 回傳 `null`
3. `real variations have their own files and activate only within their anchored range`（`tests/gallery.test.mjs:39`）— 無法讀取 `null.variant`
4. `the corrected confession CG appears only through the sunset conversation`（`tests/gallery.test.mjs:119`）— `fromText` 找不到對應節點（`start === -1`）

---

## 二、核心功能與歷史回歸問題驗收矩陣

| 功能 / 回歸檢查項目 | 實測結果 | 實測過程與觀察數據 |
| --- | :---: | --- |
| 新遊戲與姓名輸入 | ⚠️ **部分異常** | 首次無存檔可輸入姓名（如「阿澄」）並正確套用於 `birthday:2` 的 `{{player}}`；但已有存檔姓名後再開「開始遊戲 → 重新開始」會**直接跳過輸入框無法改名**（`src/main.js:344`），且會清空既有 `unlockedMemories` 與 `readKeys`。 |
| 繼續遊戲 / 自動存檔 | ✅ 通過 | 推進至第 2 章 `9 / 52` 後重整頁面，首頁「繼續遊戲」可用，點擊後完整還原至 `9 / 52`、背景與教室 CG。 |
| 章節選擇進入背景載入 | ✅ 通過 | 全 25 章皆可從章節選擇正常進入並載入正確背景，無背景消失或殘留上一章畫面（偶見網路載入瞬間短暫顯示深藍載入遮罩 `#263546`，此為防閃現刻意設計）。 |
| 手動存檔 / 快速存檔 / 讀檔 | ✅ 通過 | 於第 2 章 `8 / 52` 寫入「存檔欄位 1」與「快速存檔」，推進至 `12 / 52` 後讀回欄位 1，頁數、地點、CG 與台詞 100% 正確還原。 |
| 自動閱讀開關與狀態同步 | ✅ 通過 | 點擊「自動」後 `aria-pressed="true"` 且高亮，再次點擊可順利關閉並恢復 `"false"`；無無法關閉或圖標不同步問題。 |
| 自動閱讀等待語音播完 | ✅ 通過 | 將 `autoDelay` 設為 2 秒並開啟「語音播完再接下句」，於星野有語音台詞 `prologue` `6 / 14` 實測等待 **5,960 ms** 播完才自動推進，無搶跳。 |
| 快速跳過與未讀確認 | ✅ 通過 | 遇未讀台詞正確彈出「遇到未讀內容」確認框；按「繼續跳過」後自動推進至選項或章尾。 |
| 歷史紀錄 | ✅ 通過 | 跨章保留對話與訊息紀錄（實測於第 2 章開啟歷史可回溯第 1 章內容），字級設定同步生效。 |
| 回憶鑑賞與 CG 鑑賞 | ⚠️ **受 `confession` 影響** | 季節篩選、縮圖、詳情頁、全幅燈箱與關閉後鍵盤焦點還原皆正常（實測 `road`/`classroom`/`line`）；但 `confession` 因引文舊字串失配，解鎖後將遺漏主角回應台詞。 |
| 遊戲設定與字級切換 | ⚠️ **體驗瑕疵** | 音樂／音效／語音音量、字級（小／標準／大）、文字速度、語音開關與等待語音皆可保存並套用；但預設語音關閉且音量為 `0%`，且調整 `autoDelay` 不會即時重啟進行中的自動播放計時器。 |
| 章節過渡視窗與「不再顯示」 | ✅ 通過 | 第 1 章結束顯示過渡視窗；第 2 章勾選「之後不再顯示章節過渡」立即進入第 3 章，第 3 章結束確實略過過渡直入第 4 章。 |
| 新遊戲重置章節過渡偏好 | ✅ 通過 | 勾選不再顯示後，回首頁「開始遊戲 → 重新開始」，第 1 章結束時確實**重新顯示**過渡視窗且核取方塊恢復未勾選。 |
| LINE 訊息不播放角色語音 | ✅ 通過 | 全 25 章所有 `message` 節點（含曾出錯的 `birthday:2`、`birthday:4`）實測均未發出任何 `/vo/*.mp3` 請求。 |
| 返回標題畫面 | ✅ 通過 | 暫停選單「返回主選單」可正確停止計時器／音訊並回到首頁。 |
| 無法驗證項目（明確標註） | ℹ️ 未測 | 1) iOS Safari / Android Chrome / iPad 真機實測（僅以桌面瀏覽器模擬 390×844 與 844×390）；2) 沙盒無音訊硬體輸出，無法親耳聽檢 246 條 MP3 實際語氣與發音品質（需人工聽檢）；3) `localStorage` 拒絕寫入的瀏覽器 UI 提醒僅由單元測試驗證。 |

---

## 三、全 25 章逐章實際遊玩驗收表

（全 25 章皆以 1280×720、語音開啟 50%、文字速度 100 從「章節選擇」逐一進入並通關至「章節重玩完成」，全程 **0 個 Console Error、0 個 HTTP 404**。）

| # | 章節 ID | 章節標題 | 季節／日期（星期） | 實際載入背景 | 立繪／服裝 | CG 實測 | 粒子效果 | 語音／訊息 | 驗收判定與問題 |
| --: | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `prologue` | 走慣的路 | 夏 / 2027-07-02（五） | `yuuei-slope-summer` | `summer` | `2–11/14` 正常顯示、12 消失 | 標題頁 `is-petals` 可見 | 6/6 OK；無訊息 | ⚠️ **P2**：盛夏 7 月飄櫻花瓣；CG 誤穿冬裝長袖外套 |
| 2 | `classroom` | 教室裡的五分鐘 | 春 / 2027-04-08（四） | `classroom-spring` → `school-gate-spring` → `wisteria-crossroads-spring-dusk` | `school` | `5–24/52` 正常 | 教室 `is-petals` | 20/20 OK；1 訊息無語音 | ✅ 通過 |
| 3 | `line` | LINE 的第一個貼圖 | 春 / 2027-04-12（一） | `classroom-spring` → `school-gate-spring` | `school` | `10–14/19` 正常 | 校門外 `is-petals` | 5/5 OK；4 訊息無語音 | ✅ 通過 |
| 4 | `quiz-afternoon` | 小考後的另一種節奏 | 春 / 2027-05-08（**六**） | `classroom-spring` → `yuuei-slope-spring` | `school` | 無 | 全程 `is-petals` | 10/10 OK；2 訊息無語音 | ⚠️ **P2**：週六考小考（校曆待核） |
| 5 | `after-class-duty` | 值日後的空教室 | 春 / 2027-05-14（五） | `classroom-spring` → `yuuei-slope-spring` | `school` | 無 | 全程 `is-petals` | 9/9 OK；2 訊息無語音 | ✅ 通過 |
| 6 | `habit` | 一起走成習慣 | 春 / 2027-05-21（五） | `asanagi-park-spring`（午後／黃昏共用） | `school` | 無（已移除） | 午後 `is-petals` | 13/13 OK；1 訊息無語音 | ⚠️ **P1**：`habit:14` 日文誤譯；黃昏沿用午後圖 |
| 7 | `rain` | 雨天的那一邊 | 春 / 2027-06-11（五） | `school-gate-rain` → `yuuei-slope-rain` | `school` | `18/25` 正常 | 全程 `is-rain` 可見 | 12/12 OK；1 訊息無語音 | ✅ 通過 |
| 8 | `club-open-day` | 社團體驗日的空檔 | 夏 / 2027-06-26（**六**） | `classroom-summer` → `asanagi-park-summer-dusk` | `summer` | 無 | `sun-motes` → `fireflies` | 9/9 OK；2 訊息無語音 | ⚠️ **P2**：`classroom-summer` 空間左右鏡像反轉 |
| 9 | `tanabata` | 七夕願望不必寫滿 | 夏 / 2027-07-07（三） | `classroom-summer` → `asanagi-park-summer-dusk` → `yuuei-slope-summer` | `summer` | 無 | `sun-motes` → `fireflies` | 9/9 OK；2 訊息無語音 | ⚠️ **P2**：同上（夏教室反轉） |
| 10 | `sea` | 海風很近 | 夏 / 2027-07-24（六） | `shiomi-seaside-walk-summer-afternoon` → `sea-summer` → `...-sunset` | `beach` → `beach-barefoot` → `beach` | `12–13/31` 正常 | 無 | 13/13 OK；2 訊息無語音 | ✅ 通過（赤腳切換精準，唯單張無法換表情） |
| 11 | `confession` | **煙火前的回家路** | 夏 / 2027-08-14（六） | `shiomi-summer-festival-sunset` → `yuuei-slope-summer` → `...-fireworks` | `yukata` | ❌ **17–25/30 完全未顯示** | 無 | **11/13**（13、28 未發請求） | ❌ **P0**：告白 CG 無法顯示、2 句待重錄 |
| 12 | `newly-dating` | 交往後的第一則訊息 | 夏 / 2027-08-21（六） | `asanagi-park-summer` → `murame-cafe-sunset` → `yuuei-slope-summer` | `summer` | 無 | `sun-motes` → `fireflies` | 9/9 OK；2 訊息無語音 | ✅ 通過 |
| 13 | `first-date` | 戀人也會緊張 | 秋 / 2027-09-18（六） | `shiomi-station-autumn-morning` → `shiomi-cinema-screening` → `murame-cafe-sunset` | `autumn-casual`（影廳隱藏） | `19–24/29` 正常 | 無 | 14/14 OK；無訊息 | ⚠️ **P1**：單張私服全程無表情變化；`first-date:18` 需聽檢 |
| 14 | `cultural-helper` | 文化祭前的幫手 | 秋 / 2027-10-16（**六**） | `classroom-festival-autumn` → `yuuei-slope-autumn` | `school` | 無 | 全程 `is-leaves` | 9/9 OK；2 訊息無語音 | ⚠️ **P2**：秋坡道無海灣地標；週六放學 |
| 15 | `festival` | 星野今天很可靠 | 秋 / 2027-10-23（六） | `classroom-festival-autumn` → `school-courtyard-festival-autumn` | `school` | 無（已移除） | 無 | 10/10 OK；無訊息 | ✅ 通過 |
| 16 | `quiet-after-school` | 不說話也算一起 | 秋 / 2027-11-04（四） | `classroom-festival-autumn` → `asanagi-park-autumn` | `school` | 無 | 全程 `is-leaves` | 9/9 OK；2 訊息無語音 | ⚠️ **P1**：文化祭兩週後陰天教室卻顯示晴天彩球燈串 |
| 17 | `movie-date` | 再看一次就好 | 秋 / 2027-11-20（六） | `shiomi-cinema-lobby-overcast` → `murame-cafe-overcast` | `autumn-casual`（大廳顯示） | 無 | 無 | 11/11 OK；無訊息 | ⚠️ **P2**：單張無表情變化；`movie-date:1` 譯文略偏 |
| 18 | `winter-study` | 冬天的複習範圍 | 冬 / 2027-12-09（四） | `classroom-winter-overcast` → `yuuei-slope-birthday-winter-sunset` | `winter` | 無 | `sun-motes` / `frost` | 9/9 OK；2 訊息無語音 | ⚠️ **P2**：晴天教室用陰天圖；夜幕初上用日落圖 |
| 19 | `christmas` | 今年的最後一班 | 冬 / 2027-12-24（五） | `shiomi-station-snow-night` → `murame-cafe-snow-night` → `yuuei-slope-snow-night` | `winter` | 無 | 車站與坡道 `is-snow`、室內無雪 | 13/13 OK；無訊息 | ✅ 通過（冬 BGM 正確切換；建議優先補聖誕 CG） |
| 20 | `birthday` | 不許偷看生日計畫 | 冬 / 2028-01-23（日） | `asanagi-dai-winter-morning` → `birthday-shopping-street-noon` → `asanagi-park-birthday-winter-afternoon` → `yuuei-slope-birthday-winter-sunset` | `winter` | `19–22/29` 晴天 CG 正常 | 公園確實隱藏花瓣 | 12/12 OK；2 訊息無語音且姓名替換正確 | ✅ 通過（資料層仍殘留 `petals` 宜清理） |
| 21 | `valentines-chocolate` | 情人節的口味 | 冬 / 2028-02-14（一） | `classroom-winter-overcast` → `yuuei-slope-birthday-winter-sunset` | `winter` | 無 | `sun-motes` / `frost` | 9/9 OK；2 訊息無語音 | ⚠️ **P2**：晴天冬教室用陰天圖 |
| 22 | `ordinary` | 沒有特別安排的日子 | 冬 / 2028-02-18（五） | `classroom-winter-overcast` → `murame-cafe-overcast` | `school` | 無 | 冬季教室確實隱藏飄雪 | 6/6 OK；1 訊息無語音 | ✅ 通過 |
| 23 | `memory-book-blank` | 回憶冊的留白 | 春 / 2028-03-05（**日**） | `classroom-spring` → `asanagi-park-spring` | `school` | 無 | 全程 `is-petals` | 9/9 OK；2 訊息無語音 | ⚠️ **P2**：**星期日放學後教室**（校曆錯誤） |
| 24 | `march` | 春先的回家路 | 春 / 2028-03-21（二） | `asanagi-park-march-afternoon` → `yuuei-slope-march-afternoon` | `spring-casual` | 無 | `is-petals` | 2/2 OK；無訊息 | ✅ 通過 |
| 25 | `anniversary` | 一年前的那段路 | 春 / 2028-04-07（五） | `classroom-spring` → `yuuei-slope-spring` | `school` | 無 | 全程 `is-petals` | 7/7 OK；無訊息 | ✅ 通過（春 BGM 切換正常；建議優先補終章 CG） |

---

## 四、五種解析度 UI/UX 實測與代表性截圖

所有代表性實測截圖皆已保存於 `docs/qa-screenshots/`：

| 解析度 | 首頁構圖 | 閱讀畫面（立繪＋對話框） | CG 呈現 | 暫停／設定彈窗 | 代表性截圖 |
| --- | --- | --- | --- | --- | --- |
| **1920×1080** | 良：左卡右立繪平衡，5 鈕完整；`hero.webp` 鞋尖微切且腿髮有半透明穿透 | 優：頂列 54px、舞台 856px、對話框 150px，閱讀極舒適 | 中：舞台 2.24:1，CG 兩側有深藍黑邊 | 優：760×454px 完整置中 | [首頁](qa-screenshots/home-1920x1080.png) · [閱讀](qa-screenshots/reading-1920x1080.png) · [CG](qa-screenshots/cg-1920x1080.png) |
| **1366×768** | 良：5 鈕完整；立繪下緣超出 38px；「設定」鈕比「回憶鑑賞」高 2px | 優：頂列 54px、舞台 544px、對話框 150px | 中：舞台 2.51:1，兩側黑邊明顯 | 優：無捲動 | [首頁](qa-screenshots/home-1366x768.png) |
| **1280×720** | 良：5 鈕完整；立繪下緣超出 36px；同上 2px 對齊微差 | 優：頂列 54px、舞台 496px、對話框 150px | 中：舞台 2.58:1，兩側大面積黑邊 | 優：無捲動 | [首頁](qa-screenshots/home-1280x720.png) · [閱讀](qa-screenshots/reading-1280x720.png) |
| **844×390**（手機橫向） | **須改善**：左卡出現**內部垂直捲軸**；右下「汐見市 · 春日黃昏」標籤**直接壓在立繪小腿上** | 中：頂列單排 52.8px；舞台壓縮至 **201px** 高，立繪顯小 | **須改善**：舞台 4.20:1，**左右 57% 寬度為黑邊**，CG 縮至約 357×201px | **須改善**：暫停選單只露 3 鈕，底部 2 鈕須捲動；設定彈窗只露 4 條 | [首頁](qa-screenshots/home-844x390-landscape.png) · [閱讀](qa-screenshots/reading-844x390-landscape.png) · [CG](qa-screenshots/cg-844x390-landscape.png) · [暫停](qa-screenshots/pause-844x390-landscape.png) |
| **390×844**（手機直向） | 良：上立繪下卡片堆疊，5 鈕與註記全在首屏、無重疊 | 優：頂列 82px（上資訊下 5 鈕均分）、舞台 571px 比例舒適 | 須改善：舞台 0.68:1，上下超過 50% 為深藍留白 | 微瑕：暫停選單完整，但**設定彈窗**裁切最後核取方塊與「返回」鈕須捲動 | [首頁](qa-screenshots/home-390x844-portrait.png) · [閱讀](qa-screenshots/reading-390x844-portrait.png) · [CG](qa-screenshots/cg-390x844-portrait.png) · [設定](qa-screenshots/settings-390x844-portrait.png) |

### 關鍵問題實測截圖索引
- 告白段落無 CG：`docs/qa-screenshots/bug-confession-missing-cg.png`
- 序幕盛夏飄櫻花瓣：`docs/qa-screenshots/bug-prologue-summer-petals.png`
- 11/4 秋日陰天教室誤顯示文化祭彩球：`docs/qa-screenshots/bug-quiet-after-school-festival-bg.png`
- 正常演出對照（聖誕雪夜 / 生日晴天 CG / 終章）：`scene-christmas-snow-night.png`、`scene-birthday-sunny-cg.png`、`scene-anniversary-ending.png`

---

## 五、完整問題清單（依 P0–P3 分級）

### 🔴 P0：遊戲無法正常運作、CI 阻斷或資料遺失風險

1. **`[P0-1]` `confession` 改稿後 CG 錨點與回憶引文斷裂，導致告白 CG 完全不顯示且 4 項單元測試失敗**
   - **檔案**：`src/gallery.js:13`、`src/cg-assets.js:45-52`、`tests/gallery.test.mjs:40-47, 119-135`、`docs/cg-assets.md:36`
   - **章節**：`confession`（煙火前的回家路）
   - **重現方式**：進入 `confession` 推進至節點 17–24（UI `18/30`～`25/30`），或執行 `node --test`。
   - **原因**：`story.js` 改寫了節點 17、22、24 的文字，但 `GALLERY_CUES`、`CG_ASSETS` 與測試檔仍比對舊字串，`anchorIndex()` 回傳 `-1`。
   - **解決方案**：將 `start`/`fromText` 更新為新版節點 17、`end` 更新為新版節點 24、`quote[1]` 更新為新版節點 22，並同步更新測試與 `docs/cg-assets.md`。

2. **`[P0-2]` `scripts/import-fish-voices.mjs` 與 `assets/vo_script_ja.json` 脫節，執行匯入將覆寫抹除 91 條日常篇語音紀錄**
   - **檔案**：`assets/vo_script_ja.json`、`scripts/import-fish-voices.mjs:114-154`、`assets/fish-audio-production.json`
   - **重現方式**：以目前檔案執行 `node scripts/import-fish-voices.mjs --apply`。
   - **原因**：`vo_script_ja.json` 僅含 157 條主線／生日篇，缺 10 篇日常 91 條與 2 條 `excluded_from_game`；腳本會以 `vo_script_ja.json` 全量重建 `fish-audio-production.json`。
   - **解決方案**：先將 91 條日常日文台詞補進 `vo_script_ja.json`，並修改匯入腳本改採增量合併更新，永遠保留既有的 `excluded_from_game` 紀錄。

### 🟠 P1：明顯影響遊玩、語音或核心視覺體驗

3. **`[P1-1]` `confession:13` 與 `confession:28` 缺新版語音，引發日文配音中突兀插入系統中文 TTS，且舊 MP3 仍打包進 `site/`**
   - **檔案**：`src/audio-manifest.js:80-89`、`src/main.js:755-775`、`src/assets/audio/vo/confession-13.mp3`、`confession-28.mp3`
   - **章節**：`confession`
   - **重現方式**：開啟語音遊玩 `confession` 並推進至 UI `14/30` 與 `29/30`。
   - **解決方案**：使用 Fish Audio「星野」/ Drama 3 重錄兩句並替換原檔、恢復 `audio-manifest.js` 映射。

4. **`[P1-2]` 首頁星野立繪 `hero.webp` 嚴重去背半透明穿透瑕疵**
   - **檔案**：`src/assets/portraits/hero.webp`（截圖 `home-1920x1080.png`、`home-844x390-landscape.png` 清晰可見）
   - **重現方式**：開啟首頁即可在星野雙膝、小腿與髮尾處看見後方夕映坂道路與護欄透穿人物。
   - **原因**：先前去綠幕溢色處理閾值過寬，誤削淡色膚色與粉白髮尾的 alpha 通道。
   - **解決方案**：以精準人物遮罩重新去背（確保人物內部 alpha=255），或重製乾淨版本並更新 `runtime_manifest.json`。

5. **`[P1-3]` `habit:14` 日文配音翻譯完全錯誤；`first-date:18` 需聽檢確認是否截斷**
   - **檔案**：`assets/vo_script_ja.json:45`、`assets/fish-audio-production.json`、`src/assets/audio/vo/habit-14.mp3`、`first-date-18.mp3`
   - **章節**：`habit`、`first-date`
   - **原因**：`habit:14` 中文「很有。」（承接「有彈性嗎？」）誤譯為「ちゃんと理由はあるよ。」（我有正當理由喔）；`first-date:18` 的 `spoken_text` 紀錄在句尾斷於 `……ちょっ`（可能僅檔名長度截斷，但須人工聽檢確認）。
   - **解決方案**：將 `habit:14` 改譯為「すごくあるよ。」或「たっぷりあるよ。」並隨 `confession` 批次重錄；人工聽檢 `first-date-18.mp3` 與 `movie-date-1.mp3`。

6. **`[P1-4]` 新玩家預設語音關閉且音量為 `0%`，且開新遊戲會清空既有解鎖回憶與已讀紀錄**
   - **檔案**：`src/main.js:35-36`、`src/main.js:362-371`、`src/main.js:1106-1116`
   - **重現方式**：1) 全新瀏覽器開啟設定勾選語音卻因音量 0% 無聲；2) 解鎖回憶後點「開始遊戲 → 重新開始」，進回憶鑑賞發現變回 `0 / 15`。
   - **解決方案**：預設 `voice: 0.85`（且勾選啟用語音時若音量為 0 自動恢復 0.85）；`beginNewGame()` 保留全域系統層級資料（`unlockedMemories`、`unlockedChapters`、`completedChapters`、`readKeys`），僅重置當輪 `mainRun` 與 `skipChapterTransitions`。

7. **`[P1-5]` `quiet-after-school`（11/04 陰天教室）誤用晴天文化祭彩球教室背景**
   - **檔案**：`src/background-art.js:10`（截圖 `bug-quiet-after-school-festival-bg.png`）
   - **章節**：`quiet-after-school`
   - **解決方案**：新增秋日陰天無裝飾普通教室背景，更新 `DAILY_SCENE_ART["quiet-after-school"]`。

8. **`[P1-6]` 序幕 CG `road-familiar-slope.jpg` 服裝季節衝突（夏章立繪穿短袖，CG 穿深色長袖冬裝外套）**
   - **檔案**：`src/assets/cg/road-familiar-slope.jpg`、`src/cg-assets.js:5-12`
   - **章節**：`prologue`
   - **解決方案**：列為中期美術修訂項目，以夏季短袖制服重製或調整 CG，消除同章立繪與 CG 的明顯換裝落差。

### 🟡 P2：UI、效能、美術一致性、校曆與操作體驗問題

9. **`[P2-1]` 844×390 手機橫向多處版面擠壓（暫停選單裁切、首頁內部捲軸與標籤壓立繪、CG 左右 57% 黑邊）**
   - **檔案**：`src/styles.css:247-286`、`src/ui-theme.css:334-355`、`src/gallery.css:1-3`
   - **解決方案**：橫向矮螢幕將暫停選單按鈕改為雙欄排列；精簡橫向首頁卡片內距消除內部捲軸並微調 footer 位置；評估在矮螢幕 CG 顯示時採用半透明浮動對話框釋放舞台高度。

10. **`[P2-2]` `prologue`（7 月盛夏）飄櫻花瓣、`birthday`（1 月）資料層殘留 `petals`**
    - **檔案**：`src/story.js:352`、`src/story.js:659`（截圖 `bug-prologue-summer-petals.png`）
    - **解決方案**：將 `prologue` `effect` 改為 `""` 或 `"sun-motes"`；移除 `birthday` 公園場景的 `"petals"` 並檢查測試。

11. **`[P2-3]` 3 套單張私服立繪無法切換表情 + 5 套分層立繪站姿僵硬**
    - **檔案**：`src/portrait.js:15-19`、`src/assets/portraits/outfits/`
    - **章節**：`first-date`、`movie-date`、`march`、`sea`
    - **解決方案**：優先為 `autumn-casual` 補齊核心表情差分（4–5 種），讓兩大秋季約會章有生動情緒反饋。

12. **`[P2-4]` 部分背景空間與季節細節不一致 + 校曆星期錯誤**
    - **檔案**：`src/assets/backgrounds/classroom-summer.webp`（教室左右鏡像反轉）、`yuuei-slope-autumn.webp`（缺海灣地標）、`src/background-art.js:11-12`（冬晴教室用陰天圖、冬夜幕坡道用日落圖）、`src/story.js`（`memory-book-blank` 2028-03-05 為星期日卻寫放學後教室；`quiz-afternoon` 等 3 章落於星期六）。
    - **解決方案**：規劃微調非強制日期的日常篇至平日（留意 `validate-story` 日期嚴格遞增規則），並於中期分批補製／校正背景。

13. **`[P2-5]` 互動與工具小 Bug（改名被跳過、`autoDelay` 未即時套用、預覽伺服器缺 MIME、13.15 MB 孤兒 BGM）**
    - **檔案**：`src/main.js:343-370`、`src/main.js:1079-1102`、`tools/preview.mjs:6-16`、`src/assets/audio/bgm/hoshino-sea-theme.mp4`
    - **解決方案**：開新遊戲預填舊名但保留修改視窗並重置 `autoPlay`；調整 `autoDelay` 時重建進行中計時器；`preview.mjs` 補 `.mp3`/`.mp4` MIME 與 `Range` 支援；移出未使用的 13.15 MB BGM 並將上線 4 首 BGM 轉為純音訊格式大幅瘦身。

### ⚪ P3：未來擴充與文件／死碼整理

14. **`[P3-1]` 多份文件數據過時與程式碼死碼**
    - **檔案**：`README.md`、`RUNBOOK.md`、`knowledge/plan.md`、`docs/audio-assets.md`（混寫 250/248 條語音與 5 張 CG）；`src/main.js`（未用 `GAME_COPY`/`settings.motion`/`liveAudio`）；`src/styles.css`（舊鑑賞樣式）。
15. **`[P3-2]` 缺漏的高情感張力 CG 與語音體驗強化**
    - 補製 `christmas`、`ending`、`movie` 等專屬 CG（**依指示不恢復已主動移除的 `habit` 與 `festival` CG**）；加入「單句重聽語音」、章節選擇已讀標記、以及場景／CG 淡入淡出過場。
