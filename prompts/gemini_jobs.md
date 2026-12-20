# Gemini 批次工單｜原創場景背景與 CG

## 共通交接規則

- 場景只依本企劃的文字地點表和本專案自製草圖。若使用者明確指定既有角色參考圖，僅以該圖鎖定角色身分特徵；服裝、場景、姿勢和構圖仍依本 AU 原創製作。原始參考檔不可匯入或提交到 Repository。
- 每次產生星野立繪、表情或含星野 CG，都要附同一張原作遊戲角色畫面作身份錨點；CG 再附本專案 Gemini AU 立繪作髮型/制服連續參照。禁止只用文字重新生成星野。原作圖只上傳給 Gemini 作參考，任何輸出權利未確認前維持 `external_pending`。
- 無角色背景可以用既有遊戲/動畫場景圖參考鏡頭、光線或氛圍，但要重建汐見市的原創空間，不照搬可辨識構圖、物件、標誌或圖片像素；只選有權提供給生成服務的參考素材。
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

純甜生日場景 CG：冬日黃昏的公園長椅，星野穿著企劃中的日常冬季校園服裝，與主角分享一本打開的空白回憶冊和花瓣紀念物。若生成星野，附上使用者指定的星野原作遊戲立繪作身份參考，只保留可辨識的臉部、眼睛、粉白長髮輪廓與慵懶神情；依現代高中 AU 移除光環、武器和戰術裝備，不照抄原圖姿勢或構圖。主角可用背影、手部或肩膀呈現。畫面留足 UI 安全區，不生成可讀文字或標誌，全年齡、溫柔克制。

## Job GM-004｜小鳥遊星野 AU 對話立繪

目標檔名：`hoshino_portrait.png`（對應 manifest `hoshino_portrait`）

附上使用者指定的角色遊戲立繪作身份參考。嚴格鎖定同一角色的淡粉白色超長髮、頭頂特徵髮束、暖金琥珀色半睜眼神、年輕柔和臉型與慵懶調皮表情；不可生成一般粉髮女孩。按現代高中 AU 將戰鬥裝改成普通深藍灰制服、白襯衫、低彩度粉紅領帶與深色百褶裙，移除光環、武器、戰術裝備和識別牌。全身、單人、頭腳完整，透明背景（不支援時純白），直式 2:3，最少 1024×1536。只依參考圖保留身份特徵，不重用原圖姿勢、背景、商標或文字。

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

缺來源或使用權不清時維持 `external_pending`。匯入腳本僅檢查檔案與畫面比例，不是授權或品質核可。生成圖由原作角色參考衍生時，Reference 欄記下來源並只交付 Gemini，不把原作圖放進 `inbox_art/` 或公開 Repository。
