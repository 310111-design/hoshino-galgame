# 背景圖來源與接線紀錄

目前共有三十七張背景位於 `src/assets/backgrounds/`；三十五張已對應到劇情場景，冬季朝凪公園與春季走廊保留備用。素材依使用者指示接入；帳戶方案及衍生角色作品的公開權利仍待確認，不能據此宣稱權利方已個別核可。

既有背景輸入為 1344×756 WebP，按原製作流程以 Pillow LANCZOS 等比例放大至 1600×900、無裁切並以品質 88 儲存；放大沒有增加原生細節。2026-12-23 新增的四張 Gemini 原圖也是 1344×756 WebP，已等比例輸出為 1600×900。2026-12-24 新增的四張背景原圖同為 1344×756：藤棚路口與朝凪台冬日使用 Sharp Lanczos3，生日篇朝凪公園與夕映坂使用 Pillow LANCZOS，均等比例輸出為 1600×900，品質 88 且未裁切。另新增的兩張《春先的回家路》背景保留 Gemini 原生 1344×756 WebP，未裁切或放大。插值尺寸不代表原生解析度。個別檔案供場景切換時載入。

## 既有背景檔案與日常篇選圖

10 篇日常補篇的 22 個場景節點都已在 `src/background-art.js` 映射到已登錄的背景檔，並配用既有立繪及季節粒子。依四季場景驗收結果，新增夏季教室、夏日公園白天與傍晚、秋季夕映坂及秋季公園五張背景，修正原本夏景沿用櫻花、秋季坡道沿用冬景及秋季公園沿用春景的落差。新圖保留原生 1344×756，沒有裁切或插值放大；來源和雜湊見本文件末尾的 2026-12-26 紀錄。

| 遊戲檔案 | 使用範圍 | 輸入 SHA-256 | 輸出 SHA-256 |
| --- | --- | --- | --- |
| `classroom-spring.webp` | 春季晴天的教室 | `7241df132b2e9b63524f5a8f36408681aa29e7dfb7ca84b650df5f1bd26510d2` | `b8eb150d12be17b220ec8ab303c53716ad09a9cced6ce471b64aef8190215529` |
| `school-gate-spring.webp` | 四月晴天的校門 | `d7c1e19ce256c6e7ab005738f859c4c7c9fd8c809ff6d50bc7eb6a7a502dd4d0` | `e59b0b332053c7a50e60c99b9205ebea304076d953245c609431b6f242ab89cf` |
| `yuuei-slope-summer.webp` | 夏天晴朗黃昏與日落的夕映坂 | `a11b66aa61f4bdbe3f1953fa29f9a6a83d130d0622d24427cb396d36ff4acc24` | `e1ea65373143845801e39c2e5412c9af4a122e6c1fa8a26767fd8d740e92ac92` |
| `asanagi-park-spring.webp` | 春天晴朗的朝凪公園 | `591c1261351f140dc08ec6cfd8182a529c55fe69c8e040a3ce58349f80bd7a5f` | `73be29f8627e598c87be8a0f4fcf644f1fba47cb338a7c8b6fd2601e878b504c` |
| `asanagi-park-winter.webp` | 冬天晴朗午後的朝凪公園 | `ca550837055e87e48e99cc2e370acc7f3747473563be6a78ea53fa71ee4b3103` | `67b5113b848cf9b258b32039d817b35fdbf04abd6594ff88aed34734f91d0030` |
| `sea-summer.webp` | 夏天晴朗午後的海灣沙灘 | `0b068ae6f1a90f6f557b010c297eb6d777b8f06368a5b47494657f715c69254c` | `4cea1915e91e59514c614d6030aaab88c9fe9c637308fcbeb2b6be9d9519498c` |
| `school-hallway-spring.webp` | 春季校舍走廊；目前劇本無對應場景 | `fcd025ab483cca4299c361d80abad7bde28fd502cbd228ab433422ea7c6e0ba8` | `060fa9555dcb9dc1275c7cefa67b41bf318fa9a727e1193919b3bfdf184e1955` |
| `asanagi-park-birthday-winter-afternoon.webp` | 2028-01-23 生日篇的朝凪公園冬日午後 | `6c1eec962e592b2238bf55c85d54561c07cbf8e971b1e19dca8a4c08914a4c55` | `1228ecfc7dc5c3ff9fe988a950f8657de122c36193ad1e65852f13ddbf2cf7f5` |
| `yuuei-slope-birthday-winter-sunset.webp` | 2028-01-23 生日篇的夕映坂冬日日落 | `9209736c7e351a14a24043aebe85713aeb9af7d5f9d2b76605de24474fc86e6c` | `81ecf06f690458d1cf652ce26f631df8d572d0ef8cfc2e543ded98701fdbe468` |
| `asanagi-park-march-afternoon.webp` | 《春先的回家路》三月午後朝凪公園 | `2f4534854cf54511025f652d92b8af5240239d1fc847278b324eef06b3d6c084` | `2f4534854cf54511025f652d92b8af5240239d1fc847278b324eef06b3d6c084` |
| `yuuei-slope-march-afternoon.webp` | 《春先的回家路》三月午後夕映坂 | `9c00fa8da68d380b6ce2e9196b60f1706608d21b9b8b9c636468f87d86b93ba3` | `9c00fa8da68d380b6ce2e9196b60f1706608d21b9b8b9c636468f87d86b93ba3` |

## 2026-12-23｜雨季與海濱步道背景

在同一 Gemini 對話「星野篇背景生成」取得四張無人物原生 WebP；每張原圖都是 1344×756、16:9，遊戲用檔等比例輸出為 1600×900。雨景不含雨線，保留遊戲既有 PixiJS 雨粒子。海濱步道午後與日落版本使用相同鏡位及主要地標，供同一章節前後場景銜接。素材目前依使用者要求接入；Gemini 帳戶方案及衍生角色作品公開使用權利仍為 `pending`，不標記授權或美術驗收已完成。

| 遊戲檔案 | 劇情場景 | Gemini 下載原檔 | 原始 SHA-256 | 遊戲輸出 SHA-256 |
| --- | --- | --- | --- | --- |
| `school-gate-rain.webp` | `rain` 章「校門・陰雨」；PixiJS 疊加雨效 | `7afcb952-d56d-48de-b6d2-ac7b3779494c.webp` | `90723ee2bd20398e6587a05187b53298dd32a9b258f0777d701f3e9a662411a1` | `2804d7caccef8e0b9646c8d2c196ebbecd625f23af8e657ea4c7dcfcfdd2f7c9` |
| `yuuei-slope-rain.webp` | `rain` 章「夕映坂」；PixiJS 疊加雨效 | `f48cba62-8a7b-4c3c-a6f7-e0e6a3c4d371.webp` | `2a6bd059cbd220033909711c211c1b3993227f107599be19eea5b89277c310bd` | `fd5ed153e63f9e8a6589cbb5340afd1f580e02a04977ee8c14ac35dd9ba15c3c` |
| `shiomi-seaside-walk-summer-afternoon.webp` | `sea` 章「汐見海濱步道・午後」 | `c1926566-262f-40bd-a5be-428a7cb4fac3.webp` | `27d84f46a19d1df5cb35191887c8b583f591aec255adb9bba0f750499ea5d513` | `30e12ec342004899647887c56006b852c6fe07919a04e7c6b51efa0506b3f9f5` |
| `shiomi-seaside-walk-summer-sunset.webp` | `sea` 章「海濱步道・傍晚」 | `1501940e-c6b5-4361-8e50-d154c0b2beef.webp` | `14226fb57da71773cb0219bb48457c48292755583b409ed9585907df490174a0` | `c3f3a82e137fa52ae149c1cda8c61af358aee4921fedbd895656917b410f9725` |

原始提示、畫面描述及 Gemini 對話連結見 [`prompts/gemini_runs/2026-12-23-rain-and-sea-backgrounds.md`](../prompts/gemini_runs/2026-12-23-rain-and-sea-backgrounds.md)。完整來源欄位與檔案校驗資料見 `assets/runtime_manifest.json`。

`selectBackgroundArt` 依地點、季節、天氣與時段選圖；雨天、海濱步道及其他沒有相符素材的場景仍用原本 CSS 背景。冬季生日公園不疊春季花瓣，冬季教室不在室內疊雪。播放場景、故事文字與存檔格式未更改。

## 暮雨咖啡：晴朗傍晚

- `murame-cafe-sunset.webp`：使用者要求下以 Gemini（Nano Banana 3）生成的原創無人物咖啡店內景，左側窗外為晴朗夕陽，畫面無可讀文字。僅對應秋季晴天傍晚的「暮雨咖啡」，不套用車站約定地點、陰天或雪夜。
- 原始輸出為 1344×756 WebP（匯出檔 `abba3f033b25ff37`），SHA-256 `ddf2ef65a3415a99fe282784b0188634f794934844c923d783928091c1561d87`；以 Pillow LANCZOS 等比例放大至 1600×900，無裁切，WebP 品質 88。遊戲輸出 SHA-256 `4a6560f5b882f4a11aad92bbc11e73ebb7575ca9bd57ff84c8755b42db4408e3`。放大不增加原生細節。
- 生成日期：2026-12-20；生成對話：https://gemini.google.com/u/1/app/3e6805e8e0191f0b?hl=zh-TW 。帳戶方案與輸出權利狀態尚待確認，記錄於 runtime manifest 並保留 `pending`。

## 夕映坂：春日晴朗黃昏

- `yuuei-slope-spring.webp`：Gemini Nano Banana 3 生成；春日晴朗黃昏的海濱坡道，左側住宅與電線桿、右側護欄與海灣，維持既有夏景地標。用於四月晴朗黃昏的夕映坂（主線 `anniversary`），也作為首頁底圖；首頁仍保留漸層及山丘備援。其他天氣與時間仍採相符場景或後備。
- 原始輸出 `watermarked_img_11908458989651495557.webp` 為 1344×756，SHA-256 `ebd7d51e62f22640df22f465c5f0a1d0ea7d4b71ce71f83d9260726c6c8d210f`；等比例放大至 1600×900、無裁切，WebP 品質 88，輸出 SHA-256 `a49504bce9833eb5b3828ac6d84eae60da80a1e64c4e8a2c6ec4397ad2807a9e`。放大不增加原生細節。
- 生成對話：https://gemini.google.com/u/1/app/3f12ddc361beeae6?hl=zh-TW 。帳戶方案與輸出權利狀態尚待確認，記錄於 runtime manifest 並保留 `pending`。

## 暮雨咖啡：陰天傍晚

- `murame-cafe-overcast.webp`：Gemini Nano Banana 3 生成；同一間咖啡店的陰天傍晚內景，窗外為灰藍色街景。用於秋冬陰天傍晚的「暮雨咖啡」及靠窗座位；車站、晴天與雪夜維持各自的選圖或後備。
- 原始輸出 `watermarked_img_9795264127418876196.webp` 為 1344×756，SHA-256 `473016cdedd3d3a1ad977b62fba1561b08530c45bccc369dc9e6143f14f58894`；等比例放大至 1600×900、無裁切，WebP 品質 88，輸出 SHA-256 `26f46467cc2baba1b1b104626217d681ccc53c4eef1adbbbdcad89ed2d54ec01`。放大不增加原生細節。
- 生成對話：https://gemini.google.com/u/1/app/3e6805e8e0191f0b?hl=zh-TW 第六輪。帳戶方案與輸出權利狀態尚待確認，記錄於 runtime manifest 並保留 `pending`。

## 暮雨咖啡：聖誕雪夜

- `murame-cafe-snow-night.webp`：Gemini Nano Banana 3 生成；與既有咖啡店相同的室內機位，窗外為雪夜，店內有少量節慶裝飾。用於冬季夜晚下雪時的「暮雨咖啡」（`christmas`）；其餘天候或時段維持各自選圖或後備。
- 原始輸出 `watermarked_img_16978156432653761409.webp` 為 1344×756，SHA-256 `2a71cd194ea6ccf97a3726012a3d8f9e0113858e061f06e438813ecb2b8f6636`；等比例放大至 1600×900、無裁切，WebP 品質 88，輸出 SHA-256 `486e58ce9569ddd10deda858cce558692264c6f98b04127d2b39fe535848b979`。放大不增加原生細節。
- 生成對話：https://gemini.google.com/u/1/app/3e6805e8e0191f0b?hl=zh-TW 第七輪。帳戶方案與輸出權利狀態尚待確認，記錄於 runtime manifest 並保留 `pending`。

## 汐見中央站：電影院入口

- `shiomi-cinema-lobby-overcast.webp`：Gemini Nano Banana 3 生成；小型電影院的入口大廳，含售票窗口和通向影廳的走廊，窗外為陰天。僅用於 `movie-date` 章的電影院入口；`first-date` 章同一地點的放映中場景不套用。
- 原始輸出 `watermarked_img_1705048921814489946.webp` 為 1344×756，SHA-256 `e0e3bcbc50e7364fc2275c3c3afe1321f928d3b19817c4e8bbc61dafe49ca40c`；等比例放大至 1600×900、無裁切，WebP 品質 88，輸出 SHA-256 `032ba14efef5442ad25157a1598055a6af82c4ecc49dd898802840f3e07487ea`。放大不增加原生細節。
- 生成對話：https://gemini.google.com/u/1/app/39e48008798bcb7d?hl=zh-TW 。帳戶方案與輸出權利狀態尚待確認，記錄於 runtime manifest 並保留 `pending`。

## 汐見中央站：電影院放映室

- `shiomi-cinema-screening.webp`：Gemini Nano Banana 3 生成的無人物、無畫面內容影廳；僅用於 `first-date` 章秋季晴朗午後的「汐見中央站・電影院」放映場景，角色仍依現有邏輯隱藏；`movie-date` 章電影院入口仍使用大廳圖。
- 原始輸出 `watermarked_img_6849283395166659913.webp` 為 1344×756，SHA-256 `1466491d2b664a70ef82f8a508bc0a1164521aab3d3e03cc542f6386048c82b7`；以 Pillow LANCZOS 等比例放大至 1600×900，未裁切，WebP 品質 88；輸出 SHA-256 `40ab2f842e80ce332c42a0c0a4deab1cd99d37f44b82dafb33b50f23eb46e7c8`。放大不增加原生細節。
- 生成對話：https://gemini.google.com/u/1/app/8091f44b11a680c0?hl=zh-TW 第七輪。帳戶方案與輸出權利狀態尚待確認，記錄於 runtime manifest 並保留 `pending`。

## 汐見丘高校：文化祭教室

- `classroom-festival-autumn.webp`：Gemini Nano Banana 3 生成；秋季晴上午的校園教室，窗外秋色，教室有少量無字活動裝飾。僅用於 `festival` 章的「汐見丘高校・文化祭」教室上午場景；校園中庭和其他季節教室仍採相符場景或後備。
- 原始輸出 `watermarked_img_8761846091533715760.webp` 為 1344×756，SHA-256 `431138154ca39d1eb832b62b9a56f75d830280b90fb0b820978cb4a9915f0a8e`；等比例放大至 1600×900、無裁切，WebP 品質 88，輸出 SHA-256 `c55a54b8fd497e8d6a876edec8104d5e430fe8d1192039704399b9873ceb1922`。放大不增加原生細節。
- 生成對話：https://gemini.google.com/u/1/app/af80e07ec48f339e?hl=zh-TW 。帳戶方案與輸出權利狀態尚待確認，記錄於 runtime manifest 並保留 `pending`。

## 汐見丘高校：文化祭中庭

- `school-courtyard-festival-autumn.webp`：Gemini Nano Banana 3 生成；校舍環繞的秋日晴朗午後中庭，呈現少量無字文化祭裝飾。僅用於 `festival` 章「校園中庭」午後場景，其他公園或天氣仍採相符場景或後備。
- 原始輸出 `watermarked_img_12837615582910952794.webp` 為 1344×756，SHA-256 `8463d2d15e4792e0a5d81769775ce0737b8ab50da632f588e7346a1eb6c1b31c`；等比例放大至 1600×900、無裁切，WebP 品質 88，輸出 SHA-256 `22c79687467c576e1018218bb6003a79dc1c93d50c297e6fcc5b7004ea7f41d9`。放大不增加原生細節。
- 生成對話：https://gemini.google.com/u/1/app/2fdf8192d2c8629f?hl=zh-TW 。帳戶方案與輸出權利狀態尚待確認，記錄於 runtime manifest 並保留 `pending`。

## 汐見丘高校：冬季陰天教室

- `classroom-winter-overcast.webp`：Gemini Nano Banana 3 生成；冬季陰天放學後的二年 B 班教室，窗外為無櫻花的冬日景色。僅用於 `ordinary` 章對應的陰天教室場景；不把室外飄雪效果覆蓋到室內。
- 原始輸出 `watermarked_img_5941489409346465734.webp` 為 1344×756，SHA-256 `a9b4e2ad635add1dd72d28af5ce0c02c904fe947440f80aef2ca91cf85889720`；等比例放大至 1600×900、無裁切，WebP 品質 88，輸出 SHA-256 `080e3ee020185665f605d825d8c9d1bb4332a221b1511a2ec827eff6392b755d`。放大不增加原生細節。
- 生成對話：https://gemini.google.com/u/1/app/1fa25f9c6d49dce4?hl=zh-TW 。帳戶方案與輸出權利狀態尚待確認，記錄於 runtime manifest 並保留 `pending`。

## 汐見中央站：秋日晴朗上午

- `shiomi-station-autumn-morning.webp`：Gemini Nano Banana 3 生成的無人物海濱小城車站廣場，左側住宅、中央玻璃站入口、右側城街，秋日晴上午。僅用於 `first-date` 的車站約定地點，不套用雪夜、其他時段或電影院。
- 原始輸出 `watermarked_img_13366476535497513691.webp` 為 1344×756，SHA-256 `37aab0acb84cc5ce350f7b4cab50c3defa3e595362b2742c1f75c672abb97931`；以 Pillow LANCZOS 等比例放大至 1600×900，未裁切，WebP 品質 88；輸出 SHA-256 `c56543585427fe3a8bc783ff7add99fd5440ae05130cc3a523cb79f6c0784e47`。放大不增加原生細節。
- 生成對話：https://gemini.google.com/u/1/app/f3c41aea2604e612?hl=zh-TW 。帳戶方案與輸出權利狀態尚待確認，記錄於 runtime manifest 並保留 `pending`。

## 汐見中央站：聖誕雪夜

- `shiomi-station-snow-night.webp`：Gemini Nano Banana 3 在同一對話中生成的車站雪夜版本，保留秋日版的入口、屋頂、建築與鏡位，改為雪景及節慶燈飾；僅用於 `christmas` 車站前的冬季下雪夜景。
- 原始輸出 `watermarked_img_16074671978142043697.webp` 為 1344×756，SHA-256 `2e4b6c173864e739f72994f3efc44cfc1d629b7db63a7401bb380b2efb773700`；以 Pillow LANCZOS 等比例放大至 1600×900，未裁切，WebP 品質 88；輸出 SHA-256 `4dc1595ca03414b99ec5190dbad1fbf828132e30add0601ca935e4dd174b5103`。放大不增加原生細節。
- 生成對話：https://gemini.google.com/u/1/app/f3c41aea2604e612?hl=zh-TW 第二輪。帳戶方案與輸出權利狀態尚待確認，記錄於 runtime manifest 並保留 `pending`。

## 夕映坂：聖誕雪夜

- `yuuei-slope-snow-night.webp`：Gemini Nano Banana 3 參考既有夏季夕映坂機位生成的無人物雪夜場景；左側住宅、右側護欄及海灣位置與原圖相近，屋頂及路緣有積雪。僅用於 `christmas` 章冬季夜晚下雪時的夕映坂，飄雪由遊戲效果呈現。
- 原始輸出 `watermarked_img_7950055441873521857.webp` 為 1344×756，SHA-256 `f3a917603e3ba2585ee78f03542058c594c8bfec833415a962c3846cf6e1ac11`；以 Pillow LANCZOS 等比例放大至 1600×900，未裁切，WebP 品質 88；輸出 SHA-256 `ab3f38fd19b2fbdbb7f5a386ec82efff37f8eeed0e848aec1c66870981e773f8`。放大不增加原生細節。
- 生成對話：https://gemini.google.com/u/1/app/336282bec26a8c98?hl=zh-TW 第三輪。帳戶方案與輸出權利狀態尚待確認，記錄於 runtime manifest 並保留 `pending`。

## 汐見海濱：夏日祭典傍晚

- `shiomi-summer-festival-sunset.webp`：Gemini Nano Banana 3 生成的無人物夏日海濱祭典，平坦步道左側為攤位與燈籠，右側是海灣；夕陽下無煙火。僅用於 `confession` 章「汐見海濱・夏日祭典」夏季晴朗傍晚的場景，不用於煙火夜。
- 原始輸出 `watermarked_img_14018615415289428060.webp` 為 1344×756，SHA-256 `46cda6a667413f7f85a8628f99bf1cbf804b5365e3e30af5d75ed60668a389ea`；以 Pillow LANCZOS 等比例放大至 1600×900，未裁切，WebP 品質 88；輸出 SHA-256 `ea949942c084a6a96a8da21014eed9145243d49fe82041ab055fd0fffc55e3e9`。放大不增加原生細節。
- 生成對話：https://gemini.google.com/u/1/app/8091f44b11a680c0?hl=zh-TW 第五輪。帳戶方案與輸出權利狀態尚待確認，記錄於 runtime manifest 並保留 `pending`。

## 汐見海濱：祭典煙火夜

- `shiomi-summer-festival-fireworks.webp`：Gemini Nano Banana 3 生成同一海濱祭典鏡位的夜景，左側燈籠攤位、右側海灣上空有煙火。僅用於 `confession` 章「汐見海濱・煙火」夏季晴朗夜晚的場景，不用於祭典傍晚。
- 原始輸出 `watermarked_img_16255330532397780060.webp` 為 1344×756，SHA-256 `66ca035dfcc81efdabb138cefe54839147eab13276f5f98e479da6f3b485ee55`；以 Pillow LANCZOS 等比例放大至 1600×900，未裁切，WebP 品質 88；輸出 SHA-256 `d0344cc4ecd33293e341213eec89b029ec609adbe45ec9da9dba46f99c29379d`。放大不增加原生細節。
- 生成對話：https://gemini.google.com/u/1/app/8091f44b11a680c0?hl=zh-TW 第六輪。帳戶方案與輸出權利狀態尚待確認，記錄於 runtime manifest 並保留 `pending`。

## 藤棚路口：春日晴朗黃昏

- `wisteria-crossroads-spring-dusk.webp`：Gemini Nano Banana 3 生成的無人物 2D 動畫背景，對應 `classroom` 章 2027-04-08 的「藤棚路口」晴朗黃昏；紫藤棚、住宅街與開闊路面對應截圖中的路口場景，右側留給立繪。沒有把截圖或角色圖片上傳給 Gemini。
- 原始輸出 `88492186-567f-4410-a62c-571a2a59f0dc.webp` 為 1344×756，SHA-256 `ff9437dd349f12aa82b9505a9a3a93345745f66fa19d8d90c0994189f8afb65b`；以 Sharp Lanczos3 等比例放大至 1600×900，無裁切，WebP 品質 88，輸出 SHA-256 `b615636fbcc29e10cc1e79be30170af662d52ae12f381769c7aab67c488f76c6`。放大不增加原生細節。
- 生成日期：2026-12-24；對話：https://gemini.google.com/app/4cdbd1de0a27d885?hl=zh-TW 。Gemini 帳戶方案與原作衍生作品的公開使用權利仍待確認，runtime manifest 保留 `pending` 與 `not_verified`。

原始提示、畫面描述及生成對話見 [`prompts/gemini_runs/2026-12-24-wisteria-crossroads.md`](../prompts/gemini_runs/2026-12-24-wisteria-crossroads.md)。

## 朝凪台：冬日晴朗上午

- `asanagi-dai-winter-morning.webp`：Gemini Nano Banana 3 生成的無人物 2D 動畫背景，對應 `birthday` 章 2028-01-23 的「朝凪台・早晨」晴朗上午。兩張截圖分別顯示角色立繪與旁白，但使用相同場景，因此共用此背景。
- 原始輸出 `7c1eafe2-6e03-4d71-8679-0d22a6aa14e0.webp` 為 1344×756，SHA-256 `b78795838f216b52427f48fca9f69c921387e186bfb3ddd0a2e6bf203ba36b97`；以 Sharp Lanczos3 等比例放大至 1600×900，無裁切，WebP 品質 88，輸出 SHA-256 `cbaec567418a727ec20318fd1011e82629339b5f99ba5cc07226a78f8fdbc1a0`。放大不增加原生細節。
- 生成日期：2026-12-24；對話：https://gemini.google.com/app/4cdbd1de0a27d885?hl=zh-TW 。Gemini 帳戶方案與原作衍生作品的公開使用權利仍待確認，runtime manifest 保留 `pending` 與 `not_verified`。

原始提示、畫面描述及生成對話見 [`prompts/gemini_runs/2026-12-24-asanagi-winter-morning.md`](../prompts/gemini_runs/2026-12-24-asanagi-winter-morning.md)。

## 朝凪公園：生日篇冬日晴朗午後

- `asanagi-park-birthday-winter-afternoon.webp`：Gemini Nano Banana 3 生成的無人物 2D 動畫背景，對應 `birthday` 章 2028-01-23 朝凪公園晴朗冬日下午；生日章專用，避免沿用其他公園季節圖。乾燥步道、長椅和冬季樹木呼應公園散步場景，右側留給角色立繪；花瓣粒子沿用原場景設定並在此冬景隱藏。
- Gemini 原始 WebP `5aaca1a6-acca-4146-8eac-5274a69db1bc.webp` 為 1344×756，SHA-256 `6c1eec962e592b2238bf55c85d54561c07cbf8e971b1e19dca8a4c08914a4c55`；以 Pillow LANCZOS 等比例放大至 1600×900，未裁切，WebP 品質 88，輸出 SHA-256 `1228ecfc7dc5c3ff9fe988a950f8657de122c36193ad1e65852f13ddbf2cf7f5`。放大不增加原生細節。
- 生成日期：2026-12-24；對話：https://gemini.google.com/app/4cdbd1de0a27d885?hl=zh-TW 。使用文字提示，未上傳使用者截圖或角色圖。Gemini 帳戶方案及原作衍生作品公開使用權利仍待確認，runtime manifest 保留 `pending` 與 `not_verified`。

原始提示與輸出記錄見 [`prompts/gemini_runs/2026-12-24-asanagi-park-birthday-winter-afternoon.md`](../prompts/gemini_runs/2026-12-24-asanagi-park-birthday-winter-afternoon.md)。

## 夕映坂：生日篇冬日晴朗日落

- `yuuei-slope-birthday-winter-sunset.webp`：Gemini Nano Banana 3 生成的無人物 2D 動畫背景，對應 `birthday` 章 2028-01-23 夕映坂晴朗冬日黃昏。坡道交叉口、住宅、右側護欄與遠方海灣構成汐見市熟悉路線，右側為角色立繪保留視覺空間。
- Gemini 原始 WebP `034385bc-d064-48c4-b88c-a595ae155f23.webp` 為 1344×756，SHA-256 `9209736c7e351a14a24043aebe85713aeb9af7d5f9d2b76605de24474fc86e6c`；以 Pillow LANCZOS 等比例放大至 1600×900，未裁切，WebP 品質 88，輸出 SHA-256 `81ecf06f690458d1cf652ce26f631df8d572d0ef8cfc2e543ded98701fdbe468`。放大不增加原生細節。
- 生成日期：2026-12-24；對話：https://gemini.google.com/app/4cdbd1de0a27d885?hl=zh-TW 。使用文字提示，未上傳使用者截圖或角色圖。Gemini 帳戶方案及原作衍生作品公開使用權利仍待確認，runtime manifest 保留 `pending` 與 `not_verified`。

原始提示與輸出記錄見 [`prompts/gemini_runs/2026-12-24-yuuei-slope-birthday-winter-sunset.md`](../prompts/gemini_runs/2026-12-24-yuuei-slope-birthday-winter-sunset.md)。

執行 `node --test tests/background-art.test.mjs` 核對實際劇本選圖、fallback、檔案格式與 1600×900 輸出尺寸；設置 `BACKGROUND_STAGING_DIR` 後還可驗證本機保留的五張原始候選。另需在手機及桌面畫面確認實際裁切。先前的提示及原有紀錄見 `prompts/gemini_jobs.md`、`prompts/gemini_runs/2026-12-20-hoshino-art.md`。

原 `assets/import_manifest.json` 記錄的兩張背景採另一組 PNG 收件路徑與 `external_pending` 狀態，並非本次網站實際使用的 WebP 接線清單。其他實際使用的 WebP 請以 `assets/runtime_manifest.json` 為準，不要把尺寸轉換等同於完成權利或美術審核。

## 《春先的回家路》三月午後背景

- `asanagi-park-march-afternoon.webp`：Gemini Nano Banana 3 生成的朝凪公園三月午後無人物背景，對應春季午後的公園場景。
- Gemini 原始 WebP 為 1344×756，SHA-256 `2f4534854cf54511025f652d92b8af5240239d1fc847278b324eef06b3d6c084`；遊戲直接使用原圖，未裁切、重採樣或放大。
- `yuuei-slope-march-afternoon.webp`：Gemini Nano Banana 3 生成的夕映坂三月午後無人物背景，延續夕映坂既有海岸坡道地標。
- Gemini 原始 WebP 為 1344×756，SHA-256 `9c00fa8da68d380b6ce2e9196b60f1706608d21b9b8b9c636468f87d86b93ba3`；遊戲直接使用原圖，未裁切、重採樣或放大。
- 生成日期：2026-12-24；兩張圖來自既有的星野篇背景 Gemini 對話，依使用者要求接入遊戲。帳戶輸出權利狀態仍待確認，runtime manifest 保留 `pending`。

## 生日篇：銀波商店街中午

- `birthday-shopping-street-noon.webp`：Gemini 網頁版「星野篇背景生成」對話生成的無人物背景，對應生日篇「銀波商店街・約定地點」中午場景。
- 原生 WebP 為 1344×756，SHA-256 `488978aaafe805891425f0091f600d74c7aa4ce4c73ba2a2fd696cadca39c03f`；遊戲直接使用，未裁切、重採樣或放大。
- 生成對話：[星野篇背景生成](https://gemini.google.com/app/6097f32941c95a4d)。帳戶方案及公開使用權利仍待確認；素材清單標記 `pending` / `not_verified`。

提示及素材摘要見 [`prompts/gemini_runs/2026-12-26-birthday-shopping-street-noon.md`](../prompts/gemini_runs/2026-12-26-birthday-shopping-street-noon.md)。

## 2026-12-26｜新增季節背景以修正日常篇場景

驗收建議指出夏季教室與公園沿用春景、秋季坡道沿用冬景、秋季公園沿用春景。本批新增五張無人物背景，將上述場景改為同地點、相符季節與時段的圖片；日常篇其他立繪和 PixiJS 效果照原場景設定使用。五張均直接使用 Gemini 原生 1344×756 WebP，沒有裁切或放大；權利狀態為 `pending`，美術審查為 `not_verified`。

| 遊戲檔案 | 對應場景 | Gemini 原始檔 | SHA-256 |
| --- | --- | --- | --- |
| `classroom-summer.webp` | 社團體驗日、七夕篇的夏季午後二年 B 班教室 | `watermarked_img_9461548882272630902.webp` | `4380ab308d300498af66cecb535a25328ccac9682eb0c3da243720e0c8b39a62` |
| `asanagi-park-summer.webp` | 交往初期篇的夏季午後朝凪公園 | `watermarked_img_5657367335253105065.webp` | `402159692e789c58b0c3165f642c7738e54f902930fca48ae7ae926a53e691ee` |
| `asanagi-park-summer-dusk.webp` | 社團體驗日與七夕篇的夏季傍晚朝凪公園 | `watermarked_img_3684099443705805264.webp` | `3754ce882128c6c4b2bc4534a9a3f80b255b2deb743d902c0127b922ec5715c9` |
| `yuuei-slope-autumn.webp` | 文化祭前幫手篇的秋日放學坡道 | `5cf1e137-f46e-46b9-b315-0036c1ee99e5.webp` | `afaa3d0d45c33c76cebb3540013f5ae67e09193b7afa4f321803687f82b7ace6` |
| `asanagi-park-autumn.webp` | 不說話也算一起篇的秋日傍晚公園 | `watermarked_img_9209964718432255979.webp` | `792995701d2f30c98e2f1d9b93287ceddcd92322ab584cd7840e6c699ed8d6e5` |

夏季教室、公園日景與公園傍晚版本，以及秋季公園圖來自 Gemini 對話「夏季教室背景」；秋季坡道圖來自另一個已登入的 Gemini 帳號。五張圖皆經本機目視確認為單張空景，分別呈現夏季樹影、七夕黃昏、秋葉或落葉，留有角色與對話框空間。提示摘要及輸出來源記在 [`prompts/gemini_runs/2026-12-26-seasonal-background-corrections.md`](../prompts/gemini_runs/2026-12-26-seasonal-background-corrections.md)，詳細雜湊、尺寸和權利狀態以 `assets/runtime_manifest.json` 為準。
