# 研究快照｜Web 發布、存檔、Live2D 與供應商條款

查詢日期：2026-12-20  
檢索方式：以供應商官方條款/文件頁面為來源，使用 `curl.exe` 或瀏覽器頁面文字檢視條文；不能讀取法務內容的頁面列明限制。這是技術製作紀錄，不是法律意見。

## 查詢結果

| 領域 | 官方來源與觀察 | 本專案結論 | 重查/未確認事項 |
|---|---|---|---|
| GitHub Pages | [Using custom workflows with GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)：自訂流程可建置靜態網站，官方文件列出 `actions/configure-pages`、`upload-pages-artifact` 和 `deploy-pages` 步驟。 | workflow 採 Actions 驗證、由 `src/` 建置 `site/`、上傳 Pages artifact 並部署。 | Action 主版號、Pages 權限和 artifact 規格隨 GitHub 文件更新時重查。 |
| 瀏覽器存檔 | [MDN `localStorage`](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)：Storage 依文件的 origin 存取並可跨瀏覽器工作階段保留；無效 origin 或政策限制會丟出 `SecurityError`。 | localStorage 只用於小型進度/設定；程式捕捉儲存與解析失敗。不保證跨裝置同步，不用 `file:` URL 作正式儲存環境。 | 各瀏覽器的隱私模式、容量、清除資料和 iOS Safari 實機行為仍需驗收。 |
| Live2D | [Cubism SDK Release License](https://www.live2d.com/en/sdk/license/)：頁面說明發布含 SDK 的內容可能要符合 Publication License Agreement；頁面亦列出個人/小規模企業的免付費範圍及 Expandable Application 例外，並指出授權涉及發布情境。 | 目前不打包 Cubism runtime；保留 SVG fallback，待確定 SDK、模型來源與發布形態後再評估。 | 頁面分流/收入條件、Cubism Web SDK 版本及模型素材權仍需逐項核對。 |
| PixAI | [PixAI Terms of Service](https://pixai.art/terms-of-service)：本次抓取只回傳產品/導覽頁標題和 Terms 連結，沒有取到可供核對的條文正文。 | 不從產品頁推定生成圖權利。模型、LoRA、參考圖來源、方案與輸出條款全部列 provenance，未確認前 `external_pending`。 | 需要在正式帳戶介面讀當時有效的 Terms、模型/LoRA 條款與發布用途規則。 |
| Gemini | [Google Terms of Service](https://policies.google.com/terms?hl=en)（台灣版頁面生效 2026-07-30）稱 Google 不主張原創生成內容的所有權；[服務專屬條款清單](https://policies.google.com/terms/service-specific?hl=en) 對 Gemini Apps 列出一般 Terms 和 [Generative AI Prohibited Use Policy](https://policies.google.com/terms/generative-ai/use-policy?hl=en)。舊版 [Generative AI Additional Terms](https://policies.google.com/terms/generative-ai) 頁明示 2024-05-22 起不再適用，除非簽約商業夥伴協議引用。 | 不主張生成輸出所有權不等於使用者取得輸入參考圖或第三方角色衍生圖的權利。現行一般 Terms 要求上傳內容者有必要權利，對他人內容要求取得許可或法律依據；Prohibited Use Policy 禁止違反他人智慧財產權。 | 實際 Gemini 帳戶/產品方案、使用者提供的遊戲立繪權利、衍生圖的公開/商業範圍仍待確認。政策頁提示將在 2027-01-05 更新；該日期後重查。 |
| ElevenLabs | [Terms of Use](https://elevenlabs.io/terms-of-use)（抓取頁面為 Non-EEA 版本）：頁面片段區分 Free User 非商業用途與 Paid User 商業用途，且條款仍適用。 | 保留為候選盲測來源，不因此選定供應商。發布前確認當下付費方案、聲線/克隆權利及輸出用途；不模仿既有聲優。 | 非 EEA 版本可能不適用所有帳戶；付費與 voice/model 層級條件需逐條看。 |
| Azure AI Speech | 本次所查 [Speech-to-text privacy page](https://learn.microsoft.com/en-us/legal/cognitive-services/speech-service/speech-to-text/data-privacy-security) 是 speech-to-text 隱私頁，並非可支持 TTS 發布授權結論的頁面。 | Azure TTS 先列候選，不聲稱取得授權或決定商用狀態。 | 需改查 Azure Speech TTS 的 Microsoft Product Terms、服務條款、資料處理及生成語音揭露政策。 |

## 跨平台技術結論

- 原生 HTML/CSS/JS 配 Pages 符合「開網址直接玩」的交付形式；使用相對資產路徑，工作流程在部署前重建站點並驗必需檔案。
- 遊戲存檔只放入少量 JSON 到瀏覽器 origin 範圍的 localStorage；錯誤時退回預設值，不能存取時仍應能閱讀。
- 靜態主機不適合放供應商 API Key；外部生成工作在受控帳戶完成後，以有 provenance 的檔案交接。
- Live2D 的網頁 runtime 技術可行不代表模型、SDK、分發與商業權利均已就緒；因此目前不打包 SDK。
- 手機 UI 以重新排版、穩定觸控目標及文字可讀性為準；持續動畫不是必需，需能關閉/簡化。

## 採用限制

搜尋只涵蓋可讀的官方頁面片段，不能替代帳戶內完整條款、模型/聲線專屬授權或法律審查。發布前重查；如關鍵權利未明，維持 `external_pending` 並保留 fallback。
