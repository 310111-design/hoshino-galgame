# 音訊素材

## 四季背景音樂

Gemini 生成的四首背景音樂已接入遊戲。播放清單依目前章節的季節切換；音檔採 MP4 格式。

換曲時播放器會嘗試以約 420 毫秒交叉淡化前後曲目；若瀏覽器不支援程式調整音量則直接切換。靜音或瀏覽器無法播放時仍使用既有備援處理。

| 季節 | 曲名 | 檔案 | 時長 |
| --- | --- | --- | ---: |
| 春 | 春風與歸途 | `src/assets/audio/bgm/hoshino-spring-theme.mp4` | 75.99 秒 |
| 夏 | 夏潮與午後 | `src/assets/audio/bgm/hoshino-summer-theme.mp4` | 71.23 秒 |
| 秋 | 金葉放學路 | `src/assets/audio/bgm/hoshino-autumn-theme.mp4` | 57 秒 |
| 冬 | 窗邊的暖意 | `src/assets/audio/bgm/hoshino-winter-theme.mp4` | 77.45 秒 |

四首音樂來自 Gemini 的「星野篇背景生成」對話。Gemini 帳戶方案與公開發布權利尚未核實；逐曲人工聽檢尚待完成。

`assets/gemini-bgm-production.json` 現已列出四首季節曲目。當時未保存各曲的原始匯出檔名、確切生成日期與模型，因此清單如實保留缺項，正式發布前需回查 Gemini 對話。舊曲 `hoshino-sea-theme.mp4`（13.15 MB）因不在季節播放清單且未於遊戲中使用，已從 `src/assets/audio/bgm/` 移除以避免無謂增加 Pages 打包體積，來源紀錄仍保留於 `assets/gemini-bgm-production.json`。

## Fish Audio 日文角色語音

原有主線及生日篇 157 條（另有 2 條生日 LINE 訊息已排除），加上新補的 10 篇日常 91 條，共有 248 個應發聲日文語音節點，使用 Fish Audio「星野」/Drama 3。`confession:13` 和 `confession:28` 的繁中台詞已改寫，舊錄音已從遊戲播放清單解除；目前有 246 條語音仍在清單中，這兩句的新版日文台詞等待重錄。先前錯用「星野2」/S1 的 20 條已重新生成並替換；生日篇 14 個發聲節點亦已加入。逐句台詞、來源檔、音色和生成狀態見 [`../assets/fish-audio-production.json`](../assets/fish-audio-production.json)。

新增日常章節的 91 條已逐句生成並發布於遊戲素材目錄。目前播放清單有 246 條錄音；製作清單另有兩條新版台詞標記為 `planned`，舊 MP3 留在版本庫作為舊稿紀錄但不再播放。其餘已生成的錄音仍標記 `generated_pending_review`，尚未逐句聽檢；所有語音授權狀態維持 `unverified`。

語音輸出權利仍標記未核實，逐句音質仍待聽檢。
