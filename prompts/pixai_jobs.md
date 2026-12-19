# PixAI 批次工單｜角色立繪與表情

## 共通生圖約束

- 僅使用 `knowledge/character.md` 中已核定的小鳥遊星野 AU 外觀描述和本專案自行產生的參考素材。不得搜尋或上傳官方插畫/遊戲畫面作為圖像參考，不重做原作制服、徽章、標誌或已知構圖。
- 保留角色年齡設定為高中生；服裝端莊，避免裸露、成人化姿勢或性化鏡頭。
- 構圖供視覺小說透明立繪使用：全身、人物置中偏右、左側和下方留出對話框空間、淺色均勻背景便於去背、自然手部、乾淨輪廓。
- 請固定模型/LoRA/Seed 做差分；提示詞中只變更表情/姿勢，不改髮型、眼睛、年齡、身高比例或服裝。
- 生成後匯出 PNG，按工單檔名放入 `inbox_art/from_pixai/`。建議 1024×1536 以上、直式比例；去背後保留細髮邊緣。

## Job PX-001｜基礎全身立繪

目標檔名：`hoshino_portrait.png`（對應 manifest `hoshino_portrait`）

**English prompt**  
Create an original, polished visual-novel character illustration of Takanashi Hoshino in a gentle modern Japanese high-school alternate universe, using only the approved written character bible supplied with this project. Full-body standing portrait, relaxed sleepy posture, subtle playful warmth, soft kind eyes, clean original casual school outfit with no school emblem or recognizable franchise costume, consistent human anatomy and hands, front three-quarter view, character placed slightly right of center with clear silhouette and generous empty space on the left, neutral pale background for clean removal, detailed but restrained line art, soft warm color palette. Keep the design suitable for a wholesome all-ages romance story.

**Negative guidance**  
No official art, no screenshots, no copied pose, no logo, no trademark, no recognizable franchise uniform, no extra fingers, no cropped shoes, no text, no watermark, no sensualized pose, no mature body proportions.

## provenance_log（每次生成都填）

```text
asset_id: hoshino_portrait
provider/account plan:
model/checkpoint:
LoRA names and license links:
seed:
reference source and permission:
generated date:
export dimensions/transparency:
commercial/public distribution terms checked:
operator notes:
```

尚未生成時維持 `external_pending`。技術匯入成功只會變成 `staged`，需人工核權與審美後才標 `verified`。
