# Gemini 批次工單｜原創場景背景與 CG

## 共通交接規則

- 只使用本企劃的文字地點表和本專案自製草圖，不引用現成動漫/遊戲場景圖或受保護角色畫面。
- 場景保持汐見市原創 AU 地理：汐見丘高校、夕映坂、銀波商店街、朝凪公園和汐見中央站的方向關係以 `knowledge/story.md` 為準。
- 每個季節版本保持地平線、主要建築、道路彎向和鏡頭位置一致，只修改植物、天氣、時段和光線。
- 不在圖面生成文字、招牌品牌、校徽或浮水印；留白讓遊戲 UI 呈現日期和地點。
- 以 16:9 橫向圖輸出 PNG，至少 1600×900。檔案依 manifest 名稱放入 `inbox_art/from_gemini/`。

## Job GM-001｜春日教室背景

目標檔名：`bg_classroom_spring.png`（對應 manifest `bg_classroom_spring`）

以一間原創日本高中二年級教室為主體，春天下午的斜陽從左側窗戶照入，課桌椅呈現真實透視，窗外可見柔和春色但不要有可讀文字。鏡頭約坐姿眼高，右側人物立繪位置保持乾淨、下方保留 Galgame 對話框覆蓋區。光影柔和、無學生角色、無校徽、無品牌。

## Job GM-002｜夕映坂夏日版

目標檔名：`bg_yuuei_slope_summer.png`（對應 manifest `bg_yuuei_slope_summer`）

原創住宅區緩坡與放學步道，路面沿右前方下降至遠處的商店街方向，夏日下午暖光、遠處電線和綠樹提供日本海濱小城氛圍，不呈現真實地名或招牌。保持人物右側區域和底部文字框安全區。後續季節版應沿用同一機位與地標。

## Job GM-003｜星野生日回憶冊 CG

目標檔名：`cg_hoshino_birthday_book.png`（對應 manifest `cg_hoshino_birthday_book`）

原創純甜生日場景構圖：冬日黃昏的公園長椅，桌面/手持位置呈現一本打開的空白回憶冊與花瓣紀念物，畫面保留足夠空白供後製 UI，不生成可讀文字、照片人物或既有 IP 素材。視角溫柔克制、適合全年齡故事，不直接繪製角色，以免差分與表情偏離已核定角色稿。

## 交付檢查與 provenance_log

每張圖分開記錄：

```text
asset_id / file_name:
Gemini product and account plan:
generated date:
prompt version and reference files:
reference ownership/permission:
camera, horizon, light direction:
dimensions and crop:
applicable output/use terms checked:
manual visual review:
```

缺來源或使用權不清時維持 `external_pending`。匯入腳本僅檢查檔案與畫面比例，不是授權或品質核可。
