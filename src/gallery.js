import { CG_ASSETS } from "./cg-assets.js";

// Anchors are dialogue text rather than numeric node positions so adding a
// scene does not move artwork away from the moment it depicts. Memory IDs and
// the save format remain unchanged.
export const GALLERY_CUES = [
  { id: "road", chapter: "prologue", start: "放學後的夕映坂，我和星野總是走得比其他人慢一點。", end: "嗯。明天也一起走。", quote: ["不過，明天也會一起走吧？", "嗯。明天也一起走。"] },
  { id: "classroom", chapter: "classroom", start: "其他人都回去了。她是睡著了，還是單純不想動？", end: "那只是句很隨意的話。我卻意外地不知道該怎麼接。", quote: ["……再五分鐘。", "那就再五分鐘，然後再五分鐘。"] },
  { id: "line", chapter: "line", start: "你看，我有準時起來。", end: "你回她哪一句？", quote: ["那是因為我知道有人會等我。", "今天也順路。明天見。"] },
  { id: "habit", chapter: "habit", start: "她把書包放在長椅上，我替她把落在肩上的花瓣拿掉。", end: "五月的風很輕。我們在長椅上多待了一會兒，誰也沒有急著結束這個下午。", quote: ["只坐五分鐘。", "很有。"] },
  { id: "rain", chapter: "rain", start: "雨聲落在傘面上，隔出一小塊只聽得見彼此腳步的安靜。", end: "被你發現了。那下次也一起慢慢走吧。", quote: ["雨聲落在傘面上，隔出一小塊只聽得見彼此腳步的安靜。", "被你發現了。那下次也一起慢慢走吧。"] },
  { id: "sea", chapter: "sea", start: "海浪一層一層退回去。星野把鞋提在手上，沿著潮線慢慢走。", end: "那我先把這句話記下來。", quote: ["真的可以一直約你嗎？", "可以。", "那我先把這句話記下來。"] },
  { id: "confession", chapter: "confession", start: "話說出口以後，連山坡下祭典的喧鬧聲都像退遠了一點。星野停下腳步，低頭看著手裡的蘋果糖，耳根悄悄紅了。", end: "遠處夜空傳來一聲輕響，第一朵煙火在海灣上方綻開。星野笑著朝我伸出手，我自然地握住了她微涼的指尖。", quote: ["我也喜歡你。以後回家可以繼續一起走嗎？", "不只回家。以後妳想去的地方，我也都陪妳一起去。", "嗯。那就說好了。"] },
  { id: "date", chapter: "first-date", start: "平常只要跟著你走就好。今天我有一點在意，你會不會覺得我很可愛。", end: "你想把哪份點心分給她？", quote: ["妳很可愛。平常也是，今天也是。", "你今天怎麼這麼直接……"] },
  { id: "festival", chapter: "festival", start: "文化祭那天，二年 B 班的準備工作比預期多出不少。星野一早到校，默默把大家忘記收好的桌牌排整齊。", end: "只是剛好有看到。", quote: ["因為你累的時候會往窗邊看。", "只是剛好有看到。"] },
  { id: "movie", chapter: "movie-date", start: "她把手放在杯子旁邊，我也把自己的手輕輕放在她手邊。", end: "她把剩下的一口熱可可喝掉，朝我伸出手。", quote: ["你看，我們現在不是又好好坐在一起了嗎？", "那我就不吃醋了。至少今天先不吃。"] },
  { id: "christmas", chapter: "christmas", start: "回程的路上，雪花慢慢落下來。星野把手放進我的口袋旁邊，沒有急著收回去。", end: "說好了。", quote: ["今年可以跟你一起過，真好。", "明年也會一起。", "說好了。"] },
  { id: "birthday", chapter: "birthday", start: "她打開禮物，是一本空白的回憶冊。第一頁貼著春天的花瓣，旁邊寫著初識那天的日期。", end: "生日願望該怎麼說？", quote: ["你竟然還記得那個下午。", "我一直記得。", "謝謝你。這個禮物我會慢慢填滿。"] },
  { id: "ordinary", chapter: "ordinary", start: "我們買了兩杯熱飲，坐在窗邊看街上的人來來去去。沒有誰急著找話題。", end: "好。", quote: ["現在覺得，有你在旁邊的安靜也很舒服。", "我也喜歡。"] },
  { id: "march", chapter: "march", start: "她把書合上，朝我伸出手。我們沒有去哪裡，只是沿著常走的路回家。", end: "她把書合上，朝我伸出手。我們沒有去哪裡，只是沿著常走的路回家。", quote: ["這頁還空著。", "嗯。明天也會有新的回憶嘛。"] },
  { id: "ending", chapter: "anniversary", start: "夕陽落在路面上。星野把手伸過來，我自然地握住。", end: "明天也能繼續和喜歡的人在一起。故事到這裡告一段落，而我們的日常還會繼續。", quote: ["明天也一起走，好不好？", "好。明天也一起走。", "那就這麼說定了。"] }
];

const SEASONS = ["全部", "春", "夏", "秋", "冬"];

function anchorIndex(chapter, text) {
  return chapter.nodes.findIndex((node) => node.text === text || node.prompt === text);
}

export function artworkForMemory(id, assets = CG_ASSETS) {
  const variants = Array.isArray(assets[id]) ? assets[id] : [];
  // Do not request absent or remote placeholder images. Variations must be
  // individually supplied; cropping the same image does not create one.
  const ids = new Set(), sources = new Set();
  return variants.filter((item) => {
    if (!item || typeof item.id !== "string" || !item.id || typeof item.label !== "string" ||
        typeof item.alt !== "string" || typeof item.src !== "string" ||
        !item.src.startsWith("./assets/cg/") || ids.has(item.id) || sources.has(item.src)) return false;
    ids.add(item.id);
    sources.add(item.src);
    return true;
  });
}

export function getCGForNode(chapter, nodeIndex, assets = CG_ASSETS) {
  if (!chapter || !Number.isInteger(nodeIndex) || nodeIndex < 0) return null;
  const cue = GALLERY_CUES.find((item) => item.chapter === chapter.id);
  if (!cue) return null;
  const start = anchorIndex(chapter, cue.start);
  const end = anchorIndex(chapter, cue.end);
  if (start < 0 || end < start || nodeIndex < start || nodeIndex > end) return null;
  // Images with conflicting weather or other scene details remain available in
  // the gallery without changing the story's depicted events.
  const variants = artworkForMemory(cue.id, assets).filter((item) => item.galleryOnly !== true);
  const timed = variants.find((item) => {
    if (!item.fromText && !item.throughText) return false;
    const from = item.fromText ? anchorIndex(chapter, item.fromText) : start;
    const through = item.throughText ? anchorIndex(chapter, item.throughText) : end;
    return from >= start && through <= end && from <= through && nodeIndex >= from && nodeIndex <= through;
  });
  const variant = timed || variants.find((item) => !item.fromText && !item.throughText);
  return variant ? { cue, variant } : null;
}

// Called after the engine restores the current scene. Its result derives only
// from the current chapter and cursor, so reload, replay and old saves agree.
const failedStoryImages = new WeakMap();
export function renderStoryCG(stage, chapter, nodeIndex, assets = CG_ASSETS) {
  const active = getCGForNode(chapter, nodeIndex, assets);
  let frame = stage.querySelector(".story-cg-frame");
  if (!active) {
    frame?.remove();
    return;
  }
  const { cue, variant } = active;
  const key = cue.id + ":" + variant.id + ":" + variant.src;
  if (!failedStoryImages.has(stage)) failedStoryImages.set(stage, new Set());
  const failed = failedStoryImages.get(stage);
  if (failed.has(key)) { frame?.remove(); return; }
  if (frame?.dataset.cgKey === key) return;
  frame?.remove();
  // Keep the previous scene hidden while the CG downloads. Each frame owns
  // its image, so a late event from a removed frame cannot affect a new one.
  frame = document.createElement("div");
  frame.className = "story-cg-frame";
  frame.dataset.cgKey = key;
  frame.setAttribute("aria-busy", "true");
  const image = document.createElement("img");
  image.className = "story-cg";
  image.alt = variant.alt;
  image.hidden = true;
  image.addEventListener("load", () => {
    if (stage.querySelector(".story-cg-frame") !== frame) return;
    image.hidden = false;
    frame.removeAttribute("aria-busy");
  }, { once: true });
  image.addEventListener("error", () => {
    if (stage.querySelector(".story-cg-frame") !== frame) return;
    failed.add(key);
    frame.remove();
  }, { once: true });
  frame.append(image);
  stage.append(frame);
  image.src = variant.src;
}

function element(tag, className = "", text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function button(label, onClick, className = "gallery-button") {
  const node = element("button", className, label);
  node.type = "button";
  node.addEventListener("click", onClick);
  return node;
}

function artworkImage(variant, className, onError = () => {}) {
  const image = element("img", className);
  image.alt = variant.alt;
  image.loading = "lazy";
  image.addEventListener("error", () => {
    const note = element("span", "gallery-missing", "插畫暫時無法顯示");
    image.replaceWith(note);
    onError(note);
  }, { once: true });
  image.src = variant.src;
  return image;
}

function showFullscreen(container, memory, variants, selected) {
  const previousFocus = document.activeElement;
  const overlay = element("div", "gallery-fullscreen");
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-label", memory.title + "・全幅觀看");
  const close = button("關閉全幅", () => {
    overlay.remove();
    if (previousFocus?.isConnected && !previousFocus.disabled) previousFocus.focus();
    else (container.querySelector('[aria-pressed="true"]') || container.querySelector(".gallery-back"))?.focus();
  }, "gallery-fullscreen-close");
  const figure = element("figure", "gallery-fullscreen-figure");
  const controls = element("div", "gallery-variants");
  const render = (index, restoreFocus = false) => {
    figure.replaceChildren(artworkImage(variants[index], "gallery-fullscreen-image"),
      element("figcaption", "", memory.title + " · " + variants[index].label));
    controls.replaceChildren();
    if (variants.length > 1) variants.forEach((variant, i) => {
      const option = button(variant.label, () => render(i, true));
      option.setAttribute("aria-pressed", String(index === i));
      controls.append(option);
    });
    if (restoreFocus) controls.querySelector('[aria-pressed="true"]')?.focus();
  };
  render(selected);
  overlay.append(close, figure, controls);
  overlay.addEventListener("click", (event) => { if (event.target === overlay) close.click(); });
  overlay.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close.click();
    } else if (event.key === "Tab") {
      const focusable = [...overlay.querySelectorAll("button:not(:disabled)")];
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  container.append(overlay);
  close.focus();
}

// Keep keyboard navigation inside this gallery's outer modal without changing
// other menus. Its close button and backdrop already remove the modal.
export function manageGalleryDialog(panel, { backdrop, previousFocus, close, fallbackFocus }) {
  const restore = () => {
    if (previousFocus?.isConnected && !previousFocus.disabled && !previousFocus.closest("[hidden]")) previousFocus.focus();
    else fallbackFocus();
  };
  panel.querySelector(".modal-close")?.addEventListener("click", restore);
  backdrop.addEventListener("click", (event) => { if (event.target === backdrop) restore(); });
  panel.addEventListener("keydown", (event) => {
    if (event.target.closest(".gallery-fullscreen")) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close();
      restore();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = [...panel.querySelectorAll("button:not(:disabled)")];
    if (!focusable.length) return;
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  panel.querySelector(".gallery-filter")?.focus();
}

export function mountGallery(container, { memories, story, unlockedIds, assets = CG_ASSETS }) {
  const unlocked = new Set(Array.isArray(unlockedIds) ? unlockedIds : []);
  const items = memories.filter((memory) => unlocked.has(memory.id)).map((memory) => {
    const cue = GALLERY_CUES.find((entry) => entry.id === memory.id);
    const chapter = story.find((entry) => entry.id === cue?.chapter);
    return { memory, cue, chapter, variants: artworkForMemory(memory.id, assets) };
  });
  let season = "全部";

  const showGrid = () => {
    container.replaceChildren();
    const summary = element("p", "gallery-summary", "已收錄 " + items.length + " / " + memories.length + " 段回憶");
    const filters = element("div", "gallery-filters");
    filters.setAttribute("aria-label", "依季節篩選回憶");
    SEASONS.forEach((label) => {
      const filter = button(label, () => {
        season = label;
        showGrid();
        container.querySelector('[data-season="' + label + '"]')?.focus();
      }, "gallery-filter");
      filter.dataset.season = label;
      filter.setAttribute("aria-pressed", String(season === label));
      filters.append(filter);
    });
    container.append(summary, filters);
    const visible = items.filter((item) => season === "全部" || item.chapter?.season === season);
    if (!visible.length) {
      container.append(element("p", "gallery-empty", items.length ? "這個季節還沒有解鎖的回憶。" : "故事中解鎖的回憶會收錄在這裡。"));
      return;
    }
    const grid = element("div", "gallery-cards");
    visible.forEach((item) => {
      const card = button("", () => showDetail(item), "gallery-card");
      card.dataset.memoryId = item.memory.id;
      const preview = element("span", "gallery-card-art");
      if (item.variants.length) preview.append(artworkImage(item.variants[0], "gallery-thumb"));
      else preview.append(element("span", "gallery-card-placeholder", "尚未收錄插畫"));
      card.append(preview, element("span", "gallery-card-season", (item.chapter?.season || "") + " · " + (item.chapter?.date || "")),
        element("strong", "gallery-card-title", item.memory.title), element("span", "gallery-card-caption", item.memory.caption));
      grid.append(card);
    });
    container.append(grid);
  };

  const showDetail = (item) => {
    container.replaceChildren();
    const back = button("← 返回回憶", () => {
      showGrid();
      container.querySelector('[data-memory-id="' + item.memory.id + '"]')?.focus();
    }, "gallery-back");
    const heading = element("h3", "gallery-detail-title", item.memory.title);
    const caption = element("p", "gallery-detail-caption", item.memory.caption);
    container.append(back, heading, caption);
    let selected = 0;
    const art = element("div", "gallery-detail-art");
    const controls = element("div", "gallery-variants");
    const render = (restoreFocus = false) => {
      art.replaceChildren();
      art.className = "gallery-detail-art";
      controls.replaceChildren();
      if (!item.variants.length) {
        art.className = "gallery-detail-art is-empty";
        art.append(element("p", "gallery-missing", "這段回憶的插畫尚未收錄。"));
        return;
      }
      const fullscreen = button("全幅觀看", () => showFullscreen(container, item.memory, item.variants, selected));
      art.append(artworkImage(item.variants[selected], "gallery-detail-image", (note) => {
        if (note.parentElement === art) art.className = "gallery-detail-art is-empty";
        fullscreen.disabled = true;
      }));
      if (item.variants.length > 1) item.variants.forEach((variant, index) => {
        const option = button(variant.label, () => { selected = index; render(true); });
        option.setAttribute("aria-pressed", String(index === selected));
        controls.append(option);
      });
      controls.append(fullscreen);
      if (restoreFocus) controls.querySelector('[aria-pressed="true"]')?.focus();
    };
    render();
    container.append(art, controls);
    const quoted = item.cue?.quote.map((text) => item.chapter?.nodes.find((node) => node.text === text)).filter(Boolean) || [];
    if (quoted.length) {
      const quotes = element("section", "gallery-quotes");
      quotes.setAttribute("aria-label", "回憶中的台詞");
      quotes.append(element("h4", "", "那一天的話"));
      quoted.forEach((node) => {
        const line = element("p", "gallery-quote");
        line.append(element("strong", "", node.speaker || node.from || "旁白"), element("span", "", node.text));
        quotes.append(line);
      });
      container.append(quotes);
    }
    back.focus();
  };
  showGrid();
}
