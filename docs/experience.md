# 經驗庫索引｜小鳥遊星野篇

經驗卡片與機器索引位於 `experience/`，每卡使用 EXP-XXXX JSON，並由 `npm run validate:experience` 檢查必填欄位、索引路徑和重複 ID。

| ID | 領域 | 標題 | 狀態 | 驗證日期 | 卡片 |
|---|---|---|---|---|---|
| EXP-0001 | story_consistency | 純線性主線與章節重玩存檔隔離 | active | 2026-12-20 | `experience/story_consistency/EXP-0001-pure-linear-save-guardrail.json` |
| EXP-0002 | engine_ui | 續讀時由已消耗場景還原目前背景 | active | 2026-12-20 | `experience/engine_ui/EXP-0002-resume-scene-state.json` |
| EXP-0003 | engine_ui | 窄螢幕閱讀列採雙列排版並避免日期重複 | active | 2026-12-20 | `experience/engine_ui/EXP-0003-mobile-reading-controls.json` |
| EXP-0004 | engine_ui | GitHub Pages 輸出目錄每次乾淨重建並驗必需素材 | active | 2026-12-20 | `experience/engine_ui/EXP-0004-static-pages-build-integrity.json` |
| EXP-0005 | research | 工具/SDK 頁面可用性不等於素材發布權利已確認 | needs_recheck | 2026-12-20 | `experience/research_snapshots/EXP-0005-terms-snapshot-caveats.json` |
| EXP-0006 | engine_ui | 設定顯示值沿用實際單位，不套用百分比轉換 | active | 2026-12-20 | `src/settings.js`、`tests/settings-format.test.mjs` |
| EXP-0007 | engine_ui | 短螢幕橫向首頁採緊湊雙欄並移除最小高度溢出 | active | 2026-12-20 | `src/styles.css`、844x390/390x844 手動驗收 |
| EXP-0008 | engine_ui | Pages 部署需核對提交、Actions 與正式站存檔續讀 | active | 2026-12-20 | `experience/engine_ui/EXP-0008-pages-live-smoke-verification.json` |
| EXP-0009 | art_live2d | 既有角色參考圖鎖定 Gemini 生成辨識度 | active | 2026-12-20 | `experience/art_live2d/EXP-0009-gemini-character-reference.json` |
| EXP-0010 | research | 生成內容不主張所有權不等於取得參考圖權利 | active | 2026-12-20 | `experience/research_snapshots/EXP-0010-gemini-output-and-reference-rights.json` |
| EXP-0011 | art_live2d | Gemini 圖片可見不代表已匯出到專案 | active | 2026-12-20 | `experience/art_live2d/EXP-0011-gemini-image-export-handoff.json` |
| EXP-0012 | story_consistency | 劇本鎖定日期後同步世界觀大綱 | active | 2026-12-20 | `experience/story_consistency/EXP-0012-story-timeline-doc-sync.json` |

## 修改前快速檢索

- 劇本順序、選項、角色表現：`story_consistency/`。
- 存檔續讀、觸控、窄螢幕和 Pages 輸出：`engine_ui/`。
- 外部圖像、Live2D、語音製作和供應商研究：`art_live2d/`、`audio_vo/`、`research_snapshots/`。

## 最新研究快照

- `experience/research_snapshots/2026-12-20-platform-and-licensing.md`：官方文件檢索結果、可執行結論與重新查核限制。
- EXP-0010：Google 不主張生成輸出所有權不等於角色參考素材或衍生作品已取得公開權；每張含星野的圖仍使用一致身份參考，素材保持 `external_pending`。
- EXP-0011：Gemini 圖片/下載選項可見不等於本機取得檔案；須確認四張 PNG 真正出現在收件匣後才開始匯入。
- 本機已驗證的技術決定以 `knowledge/decision.md` 和各 EXP 卡為準。服務條款和授權不能靠舊快照推定；素材發布前須重查。

2026-12-20 Gemini 工作階段使用 Hoshino 遊戲立繪作身份參考，已生成並目視星野 AU 立繪、春日教室、夕映坂及生日 CG。PNG 尚未匯入；生日 CG 預覽為 1344×756，低於 manifest 門檻。下載/權利/尺寸限制記於 D-014 和 `prompts/gemini_runs/2026-12-20-hoshino-art.md`。
