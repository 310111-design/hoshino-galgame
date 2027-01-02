# 專案素材全量盤點與美術品質審查

盤點日期：2027-01-03  
盤點基準：分支 `handoff/confession-story-revision`（Commit `a06221c324b2fb92ed6650db99c59661c7468706`）  
涵蓋範圍：`src/assets/` 全部實體素材、`assets/runtime_manifest.json`（74 項圖片資產）、`assets/fish-audio-production.json`（250 筆語音紀錄）、`assets/gemini-bgm-production.json`（5 筆 BGM 紀錄）

---

## 一、素材總覽與容量分布

| 素材類別 | 目錄路徑 | 檔案數 | 總體積 | 使用中 / 總數 | 授權／審核現況 |
| --- | --- | ---: | ---: | :---: | --- |
| 場景背景 | `src/assets/backgrounds/` | 37 | 7.92 MB | 35 / 37 | `rights: pending` / `review: not_verified` |
| 角色立繪與表情 | `src/assets/portraits/` | 27 | 1.77 MB | 9 立繪全用；9/18 表情使用 | `rights: pending` / `review: not_verified` |
| 劇情／鑑賞 CG | `src/assets/cg/` | 9 | 3.31 MB | 8 正文+鑑賞、1 僅鑑賞（`confession` 錨點待修） | `rights: pending` / `review: not_verified` |
| UI 裝飾底圖 | `src/assets/ui/` | 1 | 0.06 MB | 1 / 1 | `rights: pending` / `review: not_verified` |
| 背景音樂（BGM） | `src/assets/audio/bgm/` | 5 | **32.80 MB** | 4 / 5（未用檔佔 13.15 MB） | `generated_pending_review` / `unverified` |
| 日文角色語音（VO） | `src/assets/audio/vo/` | 248 | 20.21 MB | 246 在播 + 2 舊檔待替換 | `generated_pending_review` / `unverified` |
| 第三方函式庫 | `src/vendor/` | 2 | 0.64 MB | PixiJS 延遲載入 | 內建本地分發 |
| **合計** | `src/assets/` + `src/vendor/` | **329** | **66.71 MB** | — | 全部 AI 生成素材公開權利待核實 |

---

## 二、背景圖片盤點（37 張 `.webp`）

- **覆蓋度**：全劇 25 章共 59 個 `scene` 節點，**59/59 皆有對應圖片（0 個回退 CSS 幾何背景）**。
- **規格**：早中批 29 張由 Gemini 原生 `1344×756` 等比例放大至 `1600×900`；近期 8 張（三月兩張、生日商店街、五張日常夏秋背景）維持原生 `1344×756`。全數檔案皆小於 500 KB。
- **未使用的備用背景（2 張）**：`asanagi-park-winter.webp`（已被 `asanagi-park-birthday-winter-afternoon.webp` 取代）、`school-hallway-spring.webp`（劇本無走廊場景）。

### 美術與情境落差審查（實地目視檢驗）
| 檔案 | 使用章節 | 視覺與情境診斷 | 優先度 |
| --- | --- | --- | :---: |
| `classroom-summer.webp` | `club-open-day`、`tanabata` | **空間鏡像反轉**：其餘教室皆為「左窗右門」，唯獨此圖變「右窗左門」，且課桌散落數個摺紙船／紙鶴略突兀。 | P2 |
| `classroom-festival-autumn.webp` | `cultural-helper`、`festival`、**`quiet-after-school`** | 用於文化祭極佳，但複用於 11/04 陰天放學後（`quiet-after-school`）時，晴朗窗光與牆上彩球串燈嚴重出戲。 | P1 |
| `yuuei-slope-autumn.webp` | `cultural-helper` | **缺少夕映坂核心地標（右側護欄與海灣）**，變成雙側圍牆住宅上坡巷，且水彩線條風格較其餘坡道圖偏淡。 | P2 |
| `classroom-winter-overcast.webp` | `ordinary`、`winter-study`、`valentines-chocolate` | 陰天氛圍極佳，但被複用於兩篇「冬日晴朗／晴」日常章節（雖不致出戲，仍可補晴天冬教室）。 | P3 |
| `yuuei-slope-birthday-winter-sunset.webp` | `birthday`、`winter-study`、`valentines-chocolate` | 品質優良；唯 `winter-study` 情境為「夜幕初上」，複用黃昏圖略偏亮。 | P3 |
| `asanagi-park-spring.webp` | `habit`、`memory-book-blank` | `habit` 節點 15 轉「黃昏」長椅仍共用同張午後公園圖，缺黃昏光影變化。 | P3 |
| `shiomi-summer-festival-fireworks.webp` / `asanagi-park-birthday-winter-afternoon.webp` | `confession` / `birthday` | 構圖、光影、留白與地標連續性皆達高水準，可作為後續補圖畫風基準。 | 優 |

---

## 三、角色立繪與表情圖層盤點（9 立繪 + 18 表情）

### 1. 立繪清單與視覺品管
| 檔案 | 類型／尺寸 | 使用章節 | 美術總監品管評語 |
| --- | --- | --- | --- |
| `hero.webp` | 首頁單人 (`832×1248`) | 首頁標題畫面 | ❌ **嚴重瑕疵（P1）**：去綠幕溢色過度，造成雙膝、小腿與長髮尾端**明顯半透明穿透**，首頁可直接透過人物腿部看到後方馬路與護欄。 |
| `outfits/school.webp` | 分層身體 (`1024×2020`) | `classroom`、`line`、`habit`、`rain`、`festival`、`ordinary`、`anniversary` 等 12 章 | 畫風、異色瞳（左金右藍）、呆毛與比例一致性高，去背乾淨；但為**對稱正面立正站姿（雙手垂放兩側）**，視覺較僵硬。 |
| `outfits/summer.webp` | 分層身體 (`1024×2020`) | `prologue`、`club-open-day`、`tanabata`、`newly-dating` | 同上，與 `school` 共用骨架，穩定但站姿僵硬。 |
| `outfits/yukata.webp` | 分層身體 (`1024×2020`) | `confession` | 深藍牽牛花浴衣與告白 CG 高度一致；穿白足袋配草履略偏正式和服感，整體優雅。 |
| `outfits/winter.webp` | 分層身體 (`1024×2020`) | `winter-study`、`christmas`、`birthday`、`valentines-chocolate` | 灰大衣＋米白圍巾＋粉格紋裙＋黑透絲襪，保暖感佳；無圍巾鬆開差分（聖誕章有鬆圍巾描寫）。 |
| `outfits/beach.webp` | 分層身體 (`1024×2020`) | `sea`（步道與穿鞋時段） | 簡潔清晰；涼鞋腳趾細節略微不均稱。 |
| `outfits/autumn-casual.webp` | 單張獨立 (`832×1248`) | `first-date`、`movie-date` | 畫質與自然動態站姿（扶斜背包微歪頭）遠勝分層立繪！但**無法切換表情**，兩大戀愛約會章全程固定微笑。 |
| `outfits/spring-casual.webp` | 單張獨立 (`832×1248`) | `march` | 自然靈動、開朗張口笑；但單張無法切表情（`march` 僅 2 句星野台詞，影響較小）。 |
| `outfits/beach-barefoot.webp` | 單張獨立 (`832×1248`) | `sea`（沙灘脫鞋段） | 手提涼鞋赤腳姿態極佳，與海邊 CG 連貫度 100%；單張無法切表情。 |

### 2. 表情圖層（18 張 `256×250`）
- **劇本實際使用（9 種，含 `soft` 轉 `neutral`）**：`neutral`、`smile`、`happy`、`shy`、`sleepy`、`tease`、`wink`、`serious`。
- **尚未被劇本使用（10 種備用）**：`angry`、`blink`、`bliss`、`confused`、`jealous`（註：`movie-date` 明明有吃醋劇情卻因用單張 `autumn-casual` 無法掛載）、`moved`、`plead`、`surprised`、`worried`、`wry`。
- **品質觀察**：目視抽檢 `shy.webp`、`sleepy.webp` 臉部羽化邊緣自然、金藍異色瞳統一，但切換不同表情時眼睛大小與座標仍有細微跳動感。

---

## 四、CG 素材盤點（9 張，覆蓋 8 / 15 個回憶錨點）

| 回憶 ID | 檔案 | 尺寸／格式 | 正文觸發狀態 | 美術總監品管評語 |
| --- | --- | --- | :---: | --- |
| `road` | `road-familiar-slope.jpg` | `1344×756` JPG | ✅ 正常 | ⚠️ **服裝季節衝突（P1）**：畫面優美、夕映坂地標正確，但兩人穿**深色長袖冬裝外套**，與夏初短袖立繪 `summer.webp` 直接矛盾。 |
| `classroom` | `classroom-first-meeting.webp` | `1344×756` WebP | ✅ 正常 | 品質極佳！櫻花窗景、慵懶撐腮、異色瞳與第一人稱袖口構圖皆達水準（制服由開襟衫略變西裝外套屬輕微差異）。 |
| `line` | `line-first-sticker.webp` | `1344×756` WebP | ✅ 正常 | 構圖自然，回眸等待感溫暖，色調與校門黃昏背景吻合。 |
| `rain` | `rain-umbrella.webp` | `1344×756` WebP | ✅ 正常 | 畫質與情感可愛；構圖偏向兩人面對面遞傘而非並肩同向走，星野右肩微出傘外，但仍具良好感染力。 |
| `sea` | `sea-shore.webp` | `1344×756` WebP | ✅ 正常 | 極佳！服裝、提涼鞋赤腳踏浪與海灣光線完美銜接 `beach-barefoot.webp`。 |
| `confession` | `confession-sunset.webp` | `1344×756` WebP | ❌ **斷裂** | 畫質極佳、浴衣與夕映坂高度一致！但因錨點失配目前正文**完全未顯示**（P0）；另註新版旁白提到「低頭看蘋果糖」，CG 中星野提束口袋並望向主角（微細差異）。 |
| `date` | `first-date-cafe.jpg` | `1344×756` JPG | ✅ 正常 | 極佳！與 `autumn-casual` 服裝及暮雨咖啡夕陽完全吻合，桌上未提前畫甜點以配合後續選項，極具企劃意識。 |
| `birthday` | `birthday-sunny-memory-book.webp` | `1344×756` WebP | ✅ 正常 | 畫質與氛圍極佳；細節上為水藍領帶＋灰格裙＋光腿＋露指手套（與 `winter.webp` 粉格裙黑絲略有出入），且背景近海濱欄杆。 |
| `birthday`（變體） | `birthday-memory-book.webp` | `1344×756` WebP | `galleryOnly` | 因雪夜＋雙金眼與正文不符而正確限制為僅鑑賞；主角遞書手勢略浮空。 |

### 尚缺專屬 CG 的回憶錨點（7 個）
- **建議補製（5 個，依情感權重排序）**：`christmas`（雪夜牽手，最優先）、`ending`（一年後夕映坂握手，最優先）、`movie`（暮雨咖啡熱可可和好）、`ordinary`（窗邊安靜喝熱飲）、`march`（三月回憶冊與歸途）。
- **已依玩家指示主動移除（2 個，除非另行要求否則不恢復）**：`habit`（一起走成習慣）、`festival`（星野今天很可靠）。

---

## 五、音訊素材盤點（BGM 5 首 + VO 246 在播 / 248 應發聲）

### 1. 四季背景音樂（`src/assets/audio/bgm/`，總計 32.80 MB）
| 檔案 | 對應季節 | 曲名 | 時長 | 檔案大小 | 狀態與建議 |
| --- | :---: | --- | ---: | ---: | --- |
| `hoshino-spring-theme.mp4` | 春 | 春風與歸途 | 75.99 秒 | 5.78 MB | 上線中；MP4 封裝過肥，建議轉純音訊 `.mp3`/`.m4a` 瘦身 |
| `hoshino-summer-theme.mp4` | 夏 | 夏潮與午後 | 71.23 秒 | 4.39 MB | 上線中；建議轉純音訊瘦身 |
| `hoshino-autumn-theme.mp4` | 秋 | 金葉放學路 | 57.00 秒 | 3.68 MB | 上線中；建議轉純音訊瘦身 |
| `hoshino-winter-theme.mp4` | 冬 | 窗邊的暖意 | 77.45 秒 | 5.80 MB | 上線中；建議轉純音訊瘦身 |
| `hoshino-sea-theme.mp4` | （未掛載） | 海風與星光 | 173.79 秒 | **13.15 MB** | **未上線孤兒大檔**（含 1024×1024 影片封面軌），卻隨 build 打包進 `site/`；建議移出 `src/assets/` 或轉純音訊供 `sea` 章節專屬使用 |

### 2. Fish Audio 日文角色語音（`src/assets/audio/vo/`，20.21 MB）
- **統一規格**：全部 250 筆製作紀錄統一使用 Fish Audio 音色「星野」/ 模型 `Fish Audio Drama 3`。無重複 SHA-256 音檔、無小於 4 KB 損毀檔（最小 15.7 KB，最大 168.0 KB）。
- **覆蓋精確統計**：
  - 全劇應發聲星野台詞（含選項星野回應）：**248 條**（原主線與生日篇 157 條 + 10 篇日常 91 條）。
  - 目前 `AUDIO_MANIFEST.voices` 實播：**246 條**。
  - 待重錄（`planned`）：**2 條**（`confession:13`、`confession:28`），但舊 MP3 檔 `confession-13.mp3`、`confession-28.mp3` 仍實體存在於 `src/assets/audio/vo/`。
  - 已正確排除（`excluded_from_game`）：**2 條**（`birthday:2`、`birthday:4`，因屬於 LINE 訊息節點不可播語音，實體 MP3 已移除）。
- **待修正／聽檢之個別台詞清單**：
  1. `confession:13`（待新錄）：`そういえばさ……前にもこんなふうに、誰かのペースに合わせてゆっくり帰ったりしてたの？`
  2. `confession:28`（待新錄）：`じゃあこれからは、どんなにくだらないことでも送っちゃうからね。`
  3. `habit:14`（**誤譯須重錄**）：中文「很有。」（有彈性嗎？）→ 目前錄成 `ちゃんと理由はあるよ。`（我有正當理由喔），建議改錄 `すごくあるよ。` 或 `たっぷりあるよ。`。
  4. `first-date:18`（**疑似截斷須聽檢**）：`spoken_text` 紀錄止於 `……ちょっ`，雖檔案達 153.7 KB（可能僅檔名長度上限截斷），仍須實際聽檢確認結尾完整。
  5. `movie-date:1`（輕微語意偏差）：中文「你們剛才聊得很開心嘛。」（對象為單一同學）→ 錄成 `さっき、みんなと楽しそうに話してたね。`（跟大家）。
  6. 另有 5 條 `match_score < 0.85`（`classroom:12`、`classroom:40`、`classroom:49`、`habit:22:1`、`sea:26:1`、`movie-date:3`）屬同義改寫，語意尚可接受，列入後續逐句聽檢清單。

---

## 六、PixiJS 粒子效果與 UI 素材盤點

- **已實作粒子類型（7 種）**：`petals`（花瓣）、`rain`（雨絲）、`snow`（雪花）、`leaves`（秋葉）、`sun-motes`（陽光微粒）、`fireflies`（螢火蟲）、`frost`（冬霜）。
- **表現審查**：
  - 雨絲（`rain`）、雪花（`christmas`）、落葉（`cultural-helper`/`quiet-after-school`）、花瓣（`classroom`/`anniversary`）皆清爽細膩，**不干擾文字閱讀**。
  - **已發現異常**：`prologue`（7 月盛夏）誤掛 `petals`；`birthday` 公園於資料層殘留 `petals`（雖已被規則隱藏）。
- **UI 素材**：僅 `src/assets/ui/notebook-paper.webp`（58 KB，1344×756）用於彈窗紙張底紋，質感與「海濱筆記本」主題契合度極高。
