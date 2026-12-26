# Seasonal background corrections — 2026-12-26

## Purpose

The visual review found four seasonal mismatches in the newly added daily chapters: summer classroom and park scenes reused spring cherry-blossom backgrounds; the October slope scene reused a winter image; and the November park scene reused a spring park image. Five new backgrounds replace those fallbacks. Summer twilight is a separate variant so the June and July evening scenes also match their time of day.

All outputs are single empty 16:9 backgrounds at Gemini's native 1344×756 resolution. They were copied without cropping, resampling, or enlargement. Rights remain `pending`; visual review remains `not_verified` beyond the recorded visual check.

## Generation records

### Summer classroom

- Gemini chat: [夏季教室背景](https://gemini.google.com/u/1/app/adc37317ae6f2cf4)
- User prompt: "社團體驗日・夏季教室"; an empty second-year Japanese high-school classroom in a coastal town in late June, warm afternoon sunlight, open windows, leafy trees outside, blank club flyers and simple paper crafts, with clear space for sprites and dialogue.
- Output: `watermarked_img_9461548882272630902.webp` → `src/assets/backgrounds/classroom-summer.webp`
- Native/output: 1344×756. SHA-256: `4380ab308d300498af66cecb535a25328ccac9682eb0c3da243720e0c8b39a62`.
- Used by `club-open-day` and `tanabata` classroom scenes.

### Summer park — afternoon

- Gemini chat: [夏季教室背景](https://gemini.google.com/u/1/app/adc37317ae6f2cf4)
- User prompt: "朝凪公園・盛夏白日"; an empty late-August afternoon in Asanagi Park, with a wooden bench, curving path, dense green trees, dappled sunlight and distant homes; no beach or sea.
- Output: `watermarked_img_5657367335253105065.webp` → `src/assets/backgrounds/asanagi-park-summer.webp`
- Native/output: 1344×756. SHA-256: `402159692e789c58b0c3165f642c7738e54f902930fca48ae7ae926a53e691ee`.
- Used by the `newly-dating` afternoon park scene.

### Summer park — dusk

- Gemini chat: [夏季教室背景](https://gemini.google.com/u/1/app/adc37317ae6f2cf4)
- User prompt: "朝凪公園・七夕夏夜前"; a quiet July 7 dusk variant of the same park layout, with the same bench and path, summer-green foliage, warm house lights and a soft orange-to-blue-purple sky; no stars or fireworks.
- Output: `watermarked_img_3684099443705805264.webp` → `src/assets/backgrounds/asanagi-park-summer-dusk.webp`
- Native/output: 1344×756. SHA-256: `3754ce882128c6c4b2bc4534a9a3f80b255b2deb743d902c0127b922ec5715c9`.
- Used by the `club-open-day` and `tanabata` dusk park scenes; it has no event-specific decorations.

### Autumn slope

- Generated in Gemini using the second logged-in account on 2026-12-26. Prompt summary: an empty 16:9 view of the familiar Yuuei residential slope after school in mid-October, with golden and rust-colored foliage, a few fallen leaves, low warm sunset light and clear space for the sprites and dialogue. No winter snow, cherry blossoms or midsummer greenery.
- Output: `5cf1e137-f46e-46b9-b315-0036c1ee99e5.webp` → `src/assets/backgrounds/yuuei-slope-autumn.webp`
- Native/output: 1344×756. SHA-256: `afaa3d0d45c33c76cebb3540013f5ae67e09193b7afa4f321803687f82b7ace6`.
- Used by `cultural-helper` at the autumn after-school slope.

### Autumn park

- Gemini chat: [夏季教室背景](https://gemini.google.com/u/1/app/adc37317ae6f2cf4)
- Prompt: "朝凪公園・深秋午後"; retain the quiet park's bench, curved path, low stone edging and distant homes, but change the foliage to gold, ochre and deep orange in a calm mid-November afternoon. Keep the open composition and omit people, text, cherry blossoms, summer greenery, snow and fireworks.
- Output: `watermarked_img_9209964718432255979.webp` → `src/assets/backgrounds/asanagi-park-autumn.webp`
- Native/output: 1344×756. SHA-256: `792995701d2f30c98e2f1d9b93287ceddcd92322ab584cd7840e6c699ed8d6e5`.
- Used by `quiet-after-school` at the autumn park bench scene.

Runtime manifest records preserve the exact source filenames, hashes, dimensions, and pending rights/review states. See `assets/runtime_manifest.json` and `docs/background-art.md`.
