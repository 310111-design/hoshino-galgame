# 迭代紀錄

## 2026-12-28｜修訂煙火前的回家路

- 使用 Gemini 會員帳號的 Neon 模型，調整祭典互動、夕映坂日常和告白情緒鋪墊；保留 `confession` 既有 30 個 helper 節點及其順序、三個場景鍵值、告白選項和交往結果。
- 只有星野 `confession:13` 與 `confession:28` 兩句日文台詞需要重錄。更新 `assets/vo_script_ja.json`，把舊 MP3 從遊戲語音清單解除，並在製作清單標成 `planned`；舊檔保留但不再播放。
- 本次交接分支為 `handoff/confession-story-revision`；未部署 GitHub Pages。新版語音完成後再恢復兩個節點的播放映射。

## 2026-12-26｜修正日常篇夏秋季背景

- 依場景驗收建議，補上夏季教室、朝凪公園夏日午後與黃昏、秋季夕映坂坡道、秋季朝凪公園五張背景，並更新日常篇場景選圖與對應樣式。角色立繪及季節粒子沿用各場景既有設定。
- 新圖均採 Gemini 原生 1344×756 WebP，未裁切或放大；來源、提示摘要與 SHA-256 已記入產圖紀錄和 runtime manifest。
- 驗收：`npm test` 82 通過、1 略過、0 失敗；劇本為 25 章／567 節點；素材來源與尺寸檢查、Pages build、`git diff --check` 通過。
- 圖像發布權利仍為 `pending`，視覺審查維持 `not_verified`，未宣稱權利或人工美術驗收已完成。
- 提交 `ffa59e493c5c5134aced74232ec019f9841a220d` 的 Actions run #61（`51921359968`）成功；正式首頁與本輪五張背景圖均回應 HTTP 200。

## 2026-12-26｜補齊日常篇背景、立繪與粒子效果

- 為 10 篇日常補篇的 22 個場景接上現有背景圖；10 篇全部使用既有角色服裝立繪及表情圖層，未新增圖片檔。
- 依春夏秋冬為每個場景加入 PixiJS 花瓣、陽光微粒、螢火、落葉或霜光效果，並保留 CSS 後備效果。
- 靜態映射檢查確認 10 篇／22 場景皆有可用的背景檔、角色服裝和粒子效果；瀏覽器實際確認春季花瓣及夏季陽光微粒已啟用 PixiJS。
- `validate:story` 確認 25 章／567 節點，`npm run build` 成功產生 9 個 Pages 必要檔案。提交 `80f3f7ec55a4d711802afb5ab6a059804b9fdc06` 的 Actions run `51901583034` 成功；Pages 首頁、`story.js`、`background-art.js`、`portrait.js`、`scene-particles.js`、`styles.css` 及抽查背景圖均回應 HTTP 200。

## 2026-12-26｜完成日常篇 Fish Audio 配音

- 完成 10 篇新增日常章節的 91 條日文配音生成與匯入；與原有主線／生日篇 159 條合計 250 條，均使用「星野」/Fish Audio Drama 3。
- 91 個新音檔放入 `src/assets/audio/vo/`，並加入 `src/audio-manifest.js` 和 `assets/fish-audio-production.json`；新增章節、台詞及音訊在此批次一併發布。
- 製作清單中的 250 條均保留 `generated_pending_review`，`license_status` 均為 `unverified`；尚未宣稱逐句聽檢或授權審查完成。
- 發布前 `audio:check` 確認 250/250 檔案已登錄；`validate:story` 確認 25 章／567 節點；`npm run build` 成功產生 9 個 Pages 必要檔案。提交 `c3e18c0095ab6ad723ac0e46e5a9aa2164348ac5` 的 Actions run `51897886338` 成功；正式站首頁、播放清單、劇本和抽查 MP3 均 HTTP 200，遠端清單含 250 條語音及 91 條新日常篇配音。

## 2026-12-26｜生日篇素材與目前音色

- Fish Audio 頁面目前選取「星野」/Fish Audio Drama 3；原用錯音色的 20 句已重錄為此音色並替換遊戲檔案。生日篇 14 句也以同音色接入，主線與生日篇共 159 條語音。
- 新增生日篇銀波商店街中午背景，並依章節時間將場景接到該圖；原生 1344×756，來源與雜湊記入 runtime manifest。
- 加入 Gemini 四季 BGM 並按章節季節播放：春《春風與歸途》75.99 秒、夏《夏潮與午後》71.23 秒、秋《金葉放學路》57 秒、冬《窗邊的暖意》77.45 秒。
- 新音訊及 Gemini 素材發布權利仍標示待核實；背景美術和逐句音訊尚未完成人工品質審查。

## 2026-12-25｜補齊 Fish Audio 日文角色語音

- 依使用者指示在已登入的 Fish Audio 帳戶生成最後 20 條日文台詞；既有 125 條為「星野」/Fish Audio Drama 3，首次生成的 20 條使用「星野2」/Fish Audio S1，後於 2026-12-26 依目前畫面音色全部改錄為「星野」/Drama 3。
- 擴充匯入器以接受兩種音色下載檔名前綴、按逐句台詞自動配對並保留舊項目的 provenance；預覽 149 個下載檔映射到 145 條唯一台詞，4 個重複候選略過，0 個未匹配。匯入完成後 `src/assets/audio/vo/` 與播放清單均為 145 條。
- 全部音檔仍標記 `license_status: unverified` / `generated_pending_review`；Fish Audio Free 條款、選定音色模型的公開分發權利和逐句音質尚未核驗，未宣稱已授權或完成聽檢。
- 新增 EXP-0019，更新本文件、README、RUNBOOK、語音規格及開發計畫；`audio:check` 驗證 145/145 MP3 與播放清單映射、`validate:experience` 19 卡、build 產生含 145 個 MP3 的 9 個必要檔案、`git diff --check` 通過。
- 提交 `34433b7cd263eb25a726f5936d63401cd8a6de69` 的 GitHub Actions run #41 成功；正式首頁、`audio-manifest.js` 和兩個新增語音檔均回應 HTTP 200。

## 2026-12-24｜補上生日篇公園午後與夕映坂冬日日落背景

- 新截圖對應 `birthday` 章 2028-01-23 的朝凪公園晴朗午後與夕映坂冬日黃昏；以專屬選圖條件避免公園落回錯誤舊景、夕映坂落回幾何備援。
- 用 Gemini Nano Banana 3 文字提示生成兩張無人物 2D 動畫背景，沒有上傳使用者截圖或角色圖。原生 1344×756，以 Pillow LANCZOS 等比例輸出 1600×900、無裁切；提示、雜湊和使用狀態記入 manifest 及來源文件。
- 權利狀態維持 pending，美術驗收未標完成；未執行測試或 Pages build，待推送後確認 CI 與部署。

## 2026-12-24｜補上朝凪台冬日早晨背景

- 新增的兩張截圖都是 `birthday` 章 2028-01-23「朝凪台・早晨」晴朗上午，只是分別顯示角色立繪與旁白。該場景沒有背景選圖，因此兩種畫面都落回抽象漸層與幾何地板；新增共用背景及精確的選圖條件。
- Gemini Nano Banana 3 原生輸出 1344×756；使用 Sharp Lanczos3 等比例輸出 1600×900，沒有裁切。素材來源、提示與權利狀態記入 manifest 和來源文件；公開使用權利維持 pending，未標記美術驗收完成。
- 未執行測試或 Pages build；待依專案流程驗證後發布。

## 2026-12-24｜補上藤棚路口黃昏背景

- 依截圖中的「藤棚路口・黃昏」對應到 `classroom` 章 2027-04-08 的 `road` 場景；原選圖沒有該地點分支，所以畫面落回抽象漸層與幾何地板。新增精確的晴朗春日黃昏條件、背景圖 CSS 和 Gemini 生成素材。
- Gemini Nano Banana 3 原生輸出 1344×756；使用 Sharp Lanczos3 等比例輸出 1600×900，沒有裁切。原始提示、雜湊和用途記於 runtime manifest、`docs/background-art.md` 與 `prompts/gemini_runs/2026-12-24-wisteria-crossroads.md`；公開使用權利維持 pending，未標記美術驗收完成。
- 未執行測試或 Pages build；待依專案流程驗證後發布。

## 2026-12-23｜補齊雨季與海濱步道背景

- 從已登入的 Gemini「星野篇背景生成」瀏覽器對話匯出四張原圖並逐張預覽：校門雨景、夕映坂雨景、海濱步道午後與同鏡位日落。原始 WebP 均為 1344×756，遊戲輸出以本機瀏覽器等比例轉為 1600×900，沒有裁切。
- 更新場景選圖，兩張雨景只對應「雨天的那一邊」的校門與夕映坂節點；午後和日落圖對應「海風很近」步道節點。雨線不寫入圖片，沿用 PixiJS 雨效。
- 更新 runtime manifest、原始提示與來源紀錄；生成服務方案及衍生角色公開使用權利維持 pending，沒有標記授權或美術驗收完成。
- `npm run build` 已成功從 `src/` 產生 9 個 Pages 必需檔案；Actions 與正式站結果待推送後補記。

## 2026-12-20｜回憶鑑賞與劇情插畫定位

- 沿用既有解鎖 ID，加入季節篩選、回憶台詞、差分與全幅觀看；劇情插畫由章節和目前游標推導，不改存檔格式。空圖與載入失敗會顯示提示；未提供正式 CG 時不虛構素材。
- 補上鍵盤焦點管理和缺圖回退測試；已在本機瀏覽回憶列表和詳情，正式插畫、全幅和手機畫面仍待素材與裝置驗收。候選背景維持獨立原型，未加入正式網站。

## 2026-12-20｜讓儲存錯誤可見且不中斷遊玩

- 把 JSON storage 讀寫抽成可注入 API 的安全 helper；讀取失敗時回退預設副本，寫入失敗明確回傳 false，主程式顯示一次可關閉且帶 aria-live 的提示，遊戲閱讀不中斷。
- 維持手動存檔原有的失敗對話；新增測試覆蓋無資料、部分設定合併、儲存 API 拋錯、損壞 JSON 和配額寫入失敗；新增 EXP-0015，更新系統需求和路線圖。
- 驗證：`npm test` 19/19、`validate:experience` 15 卡、`validate:story` 15 章/374 節點、Pages build 8 個必要檔案、`git diff --check` 通過。
- commit `37e8d1164052dfa6db07a507245383a101e39ad1` 已部署於 Pages run #19，正式首頁 HTTP 200，`Last-Modified` 05:45:19 UTC。
- 瀏覽器拒絕儲存時提醒的實際畫面與關閉操作仍待手動驗收；自動化瀏覽器連線本輪逾時。
- 適用範圍：localStorage 不可用、滿額或損壞時的玩家告知與安全降級。

## 2026-12-20｜新增可保存的對話字級設定

- 設定頁新增小/標準/大三段對話字級，跟隨現有 localStorage 設定保存；CSS 同步調整對話、LINE 訊息與歷史回顧，並為 range slider 加上中文 `aria-valuetext`。
- 新增 EXP-0014，更新系統需求、README、經驗索引和路線圖；沒有更動劇本或既定角色設定。
- 驗證：`npm test` 17/17、`validate:experience` 14 卡、`validate:story` 15 章/374 節點、build 8 個必要檔案、`git diff --check` 通過。
- 實際瀏覽器調整/重整保存、長對話的三種字級、手機旋轉版面仍待手動驗收；本輪 Gemini 分頁重連失敗後，沒有宣稱互動驗收通過。
- commit `4273c8f94b1f87c59f6a0ec3af817966347e84f3` 已推送，Actions run #17 成功，Pages HTTP 200，`Last-Modified` 為 2026-12-20 05:35:11 UTC。
- 後續把字級設定延伸到歷史回顧；commit `c9328abd23a64e62a39975cf98ef7145e4118ed1` 的 run #20 成功，Pages HTTP 200，`Last-Modified` 為 2026-12-20 05:51:26 UTC。
- 適用範圍：長篇對話、需要閱讀字級調整的桌機/手機/平板 VN 介面。

## 2026-12-20｜強化角色參考圖驗收並重試 Pages

- 並排檢查原作遊戲立繪與 Gemini 首輪校園立繪後，採用使用者回饋：首稿整體仍不像同一個角色，不視為通過。工單改成原作畫面是主要身份/比例錨點，臉型、瀏海/髮束、髮色髮長、眼神表情和身材比例不符即退件；只有人工驗收通過的 AU 立繪才可當 CG 第二參考。
- 新增 EXP-0013，更新 `prompts/gemini_jobs.md`、美術知識、`knowledge/plan.md`、`RUNBOOK.md` 與產圖紀錄。原作參考仍不進 Repository；生成 PNG、尺寸和發布權利維持待補。
- Gemini 分頁重新連線時 `Page.getFrameTree` 逾時，修訂提示未送出。本輪停止重試，依 EXP-0011 記錄阻塞，等待下次可讀取已登入對話時再執行。
- Pages run #15 成功部署 `582f67cacbd342ed58687edda68c1612c39d589e`；正式頁面 HTTP 200，`Last-Modified` 為 2026-12-20 05:23:54 UTC。
- 驗證：`npm test` 16/16、`validate:story` 15 章/374 節點、`validate:experience` 13 卡、`assets:check` 0 ready/4 pending、`audio:check` 15 pending、`build` 8 個必要檔案、`git diff --check` 通過。
- 適用範圍：既有角色立繪/CG 一致性，以及 Pages 重試、生成素材未提交或未驗收時的狀態追蹤。

## 2026-12-20｜同步劇本日期與世界觀大綱

- 抽核 15 章的已鎖定日期、季節與場景順序，確認春季初識後的主線日期遞增，序幕 2027-07-02 是有意放在春季回溯之前；生日維持 2028-01-23。
- 發現 `knowledge/story.md` 尚寫「年份待定」，回填正式日期錨點及各季章節日期；真實日本校曆/星期仍保留待查，沒有改動劇情。
- 新增 EXP-0012。驗證：`npm test` 16/16、`npm run validate:story`（374 節點）、`npm run validate:experience`（12 卡），全數通過。
- run #13（`a5bc57b`）失敗已查明：校驗、建置、Pages artifact 上傳都成功，只有 `Publish` 收到 GitHub 註記「Deployment failed, try again later.」；run #12 部署的正式頁面仍 HTTP 200。已以新本機驗證提交安排自動重試。
- 適用範圍：正式劇本鎖定後，讓世界觀大綱、章節時序和 CG 排程保持一致。

## 2026-12-20｜固定角色參考流程並重查 Gemini 條款

- 使用者再次明確要求以外部圖片/原作遊戲角色畫面作參考，避免生成結果變成通用粉髮角色。已確認既有 Gemini 對話附上 Hoshino 遊戲立繪；AU 立繪及生日 CG 提示都沿用該身份錨點。
- 將後續要求寫入 `prompts/gemini_jobs.md`、`knowledge/art.md` 和 `knowledge/plan.md`：星野每張角色圖/CG 都附同一原作參考，CG 再附 AU 立繪；背景參考只作鏡頭/光線線索，不照抄圖像。
- 重查 Google 台灣版 Terms（2026-07-30 生效）、Gemini Apps 專屬條款清單和 2024-12-17 的 Prohibited Use Policy。Google 不主張原創生成輸出所有權，但輸入參考及既有角色的公開權利未因此解決；新增 EXP-0010，四張圖維持 `external_pending`。
- GitHub Actions run #9 在 `25fac48216411d89d3921eba8370a8984aed0980` 完整成功，Pages 正式首頁 HTTP 200。完整產品校驗與本輪推送結果列於本次迭代提交記錄。
- 本輪首個知識提交 `13d7825f902e1d41f0106c45b5f95fa47be19712` 已推送；Actions run #10 成功，Pages 正式首頁 2026-12-20 04:38 UTC 回應 HTTP 200，`Last-Modified` 為 04:31:25 UTC。
- 驗收回流提交 `9bb6ec9bf8eca121ca88907d243208965487a3c4` 已推送；Actions run #11 成功，Pages 正式首頁 2026-12-20 04:42 UTC 回應 HTTP 200，`Last-Modified` 為 04:41:52 UTC。
- 部署證據提交 `2e2991415e8504d6aafbe5fbfe5d7ad8f639806a` 已推送；Actions run #12 成功，Pages 正式首頁 2026-12-20 04:49 UTC 回應 HTTP 200，`Last-Modified` 為 04:47:55 UTC。
- 本輪本機驗證：`npm test` 16/16；`validate:story` 15 章/374 節點；`validate:experience` 11 卡；`assets:check` 4 項待匯出；`audio:check` 15 項待人工授權審查；`build` 成功產生 8 個必要檔案；`git diff --check` 無格式錯誤。
- 嘗試以 Gemini 燈箱正式「下載」選項匯出生成圖時，頁面下載事件及 UI 操作分別逾時，沒有取得本機檔案；保留 Gemini 對話供手動匯出並新增 EXP-0011。沒有把任何原作參考圖或隱藏瀏覽器下載資料放進 Repository。
- 適用範圍：既有動畫/遊戲角色的圖像一致性、Gemini 生成素材匯入，以及公開發布前的來源權利檢查。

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
