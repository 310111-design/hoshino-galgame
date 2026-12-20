# ElevenLabs 音訊製作

遊戲支援按場景播放 BGM，並按章節、節點及選項播放星野的錄製語音。`src/audio-manifest.js` 只列出已保存的音檔；沒有檔案時保留現有的合成音樂及裝置語音後備。空清單不代表已生成音訊。

`scripts/elevenlabs-generate.mjs` 預設只列出待製作數量，不會呼叫 ElevenLabs 或使用額度：

```sh
node scripts/elevenlabs-generate.mjs
node scripts/elevenlabs-generate.mjs --mode voice --chapter prologue
node scripts/elevenlabs-generate.mjs --mode music --background road
```

正式製作前須自行確認帳戶額度、所選聲線、音樂下載和發布權限。將 API 金鑰和選定的聲線 ID 分別設為當前終端工作階段的 `ELEVENLABS_API_KEY` 和 `ELEVENLABS_VOICE_ID`，不要寫入專案或提交。加上 `--generate` 才會發出請求；可使用 `--limit` 分批製作，已登記的檔案會跳過。例如：

```sh
node scripts/elevenlabs-generate.mjs --mode voice --chapter prologue --limit 1 --generate
node scripts/elevenlabs-generate.mjs --mode music --background road --generate
```

如 Node.js 無法驗證系統憑證，可在支援的 Node 版本使用 `node --use-system-ca` 執行。程式將成功返回的 MP3 儲存於 `src/assets/audio/`，更新播放清單及 `assets/elevenlabs-production.json`。產生後需試聽、檢查來源與方案權限，並重新建置遊戲；這些紀錄不自動代表權利或音質已驗收。
