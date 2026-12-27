// Five compatible outfit bodies share face coordinates. Independent seasonal
// outfits are complete illustrations and do not use the old face layers.
const BASE = './assets/portraits/';
const OUTFITS = Object.freeze({
  prologue: 'summer', classroom: 'school', line: 'school', habit: 'school', rain: 'school',
  confession: 'yukata', festival: 'school', christmas: 'winter', birthday: 'winter',
  ordinary: 'school', anniversary: 'school', 'first-date': 'autumn-casual', 'movie-date': 'autumn-casual',
  march: 'spring-casual',
  'quiz-afternoon': 'school', 'after-class-duty': 'school', 'club-open-day': 'summer',
  tanabata: 'summer', 'newly-dating': 'summer', 'cultural-helper': 'school',
  'quiet-after-school': 'school', 'winter-study': 'winter', 'valentines-chocolate': 'winter',
  'memory-book-blank': 'school'
});
const STANDALONE_DIMENSIONS = Object.freeze({
  'autumn-casual': { width: 832, height: 1248 },
  'spring-casual': { width: 832, height: 1248 },
  'beach-barefoot': { width: 832, height: 1248 }
});
const EXPRESSIONS = new Set(['neutral', 'smile', 'happy', 'surprised', 'confused', 'worried', 'angry', 'shy', 'sleepy', 'serious', 'wry', 'plead', 'jealous', 'moved', 'bliss', 'tease', 'blink', 'wink']);
const BAREFOOT = '海浪一層一層退回去。星野把鞋提在手上，沿著潮線慢慢走。';
const NS = 'http://www.w3.org/2000/svg';
const states = new WeakMap();
const imageCache = new Map();
const PORTRAIT_LOAD_TIMEOUT_MS = 8000;

// Nothing is stored in saves: the current chapter/cursor always reconstructs it.
export function portraitForNode(chapter, index, expression) {
  if (!chapter || !Array.isArray(chapter.nodes) || !Number.isInteger(index) || index < -1 || index >= chapter.nodes.length) return null;
  let outfit = OUTFITS[chapter.id] || null;
  if (chapter.id === 'sea') {
    const sand = chapter.nodes.findIndex(node => node.type === 'scene' && node.location === '海灣沙灘');
    const barefoot = chapter.nodes.findIndex(node => node.text === BAREFOOT);
    const nextScene = chapter.nodes.findIndex((node, nodeIndex) => nodeIndex > sand && node.type === 'scene');
    const end = nextScene >= 0 ? nextScene : chapter.nodes.length;
    // The title and pre-cue beach use the sandal outfit. Bare feet and shoes in
    // hand appear only after the cue and before leaving the sandy shore. The
    // following seaside walkway and return journey use the sandal outfit again.
    outfit = null;
    if (sand >= 0 && barefoot > sand && barefoot < end) {
      if (index === -1 || index >= sand && index < barefoot) outfit = 'beach';
      else if (index >= barefoot && index < end) outfit = 'beach-barefoot';
      else if (nextScene >= 0 && chapter.nodes[nextScene].background === 'sea' &&
               chapter.nodes[nextScene].location === '海濱步道') {
        const boundary = chapter.nodes.findIndex((node, nodeIndex) =>
          nodeIndex > nextScene && (node.type === 'scene' || node.type === 'memory'));
        const walkwayEnd = boundary >= 0 ? boundary : chapter.nodes.length;
        if (index >= nextScene && index < walkwayEnd) outfit = 'beach';
      }
    }
  }
  if (!outfit) return null;
  let face = expression || chapter.nodes[index]?.expression || 'neutral';
  if (face === 'soft') face = 'neutral';
  if (!EXPRESSIONS.has(face)) face = 'neutral';
  if (STANDALONE_DIMENSIONS[outfit]) {
    return { outfit, expression: face, bodySrc: BASE + 'outfits/' + outfit + '.webp', faceSrc: null, standalone: true, ...STANDALONE_DIMENSIONS[outfit] };
  }
  return { outfit, expression: face, bodySrc: BASE + 'outfits/' + outfit + '.webp', faceSrc: BASE + 'faces/' + face + '.webp' };
}

function preload(src, document) {
  if (imageCache.has(src)) return imageCache.get(src);
  const promise = new Promise(resolve => {
    const image = new document.defaultView.Image();
    let settled = false;
    const finish = (ready) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      image.onload = null;
      image.onerror = null;
      resolve(ready);
    };
    const timer = setTimeout(() => finish(false), PORTRAIT_LOAD_TIMEOUT_MS);
    image.onload = () => finish(true);
    image.onerror = () => finish(false);
    image.src = src;
  });
  imageCache.set(src, promise);
  promise.then(ok => { if (!ok && imageCache.get(src) === promise) imageCache.delete(src); });
  return promise;
}

function clearLayer(state) {
  state.svg?.remove();
  state.svg = null;
  state.face = null;
  state.current = null;
  state.faceReady = false;
}

function restoreFallback(state) {
  clearLayer(state);
  state.fallback.hidden = false;
}

function imageElement(document, href, x, y, width, height) {
  const image = document.createElementNS(NS, 'image');
  for (const [name, value] of Object.entries({ href, x, y, width, height })) image.setAttribute(name, String(value));
  image.setAttribute('preserveAspectRatio', 'none');
  return image;
}

function showLayer(wrap, state, look, faceReady) {
  const document = wrap.ownerDocument;
  const svg = document.createElementNS(NS, 'svg');
  const width = look.width || 1024;
  const height = look.height || 2020;
  svg.setAttribute('class', 'layered-portrait');
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.setAttribute('preserveAspectRatio', 'xMidYMax meet');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', '星野');
  svg.append(imageElement(document, look.bodySrc, 0, 0, width, height));
  let face = null;
  if (look.faceSrc) {
    face = imageElement(document, faceReady ? look.faceSrc : '', 384, 262, 256, 250);
    if (!faceReady) face.setAttribute('visibility', 'hidden');
    svg.append(face);
  }
  wrap.append(svg);
  state.svg = svg;
  state.face = face;
  state.current = look;
  state.faceReady = faceReady;
  state.fallback.hidden = true;
}

// Call after the engine decides whether the entire portrait-wrap is hidden.
// A late image response can never replace a newer scene. Missing bodies leave
// the original SVG visible; missing faces leave the body intact.
export async function renderPortrait(wrap, chapter, index, { expression, loadImage } = {}) {
  if (!wrap || !wrap.ownerDocument) return false;
  const fallback = wrap.querySelector('#hoshino-portrait');
  if (!fallback) return false;
  let state = states.get(wrap);
  if (!state) { state = { fallback, seq: 0, svg: null, face: null, current: null }; states.set(wrap, state); }
  state.fallback = fallback;
  const seq = ++state.seq;
  const look = portraitForNode(chapter, index, expression);
  if (!look) { restoreFallback(state); return false; }
  const load = loadImage || (src => preload(src, wrap.ownerDocument));
  if (state.svg && state.current?.bodySrc === look.bodySrc) {
    if (!look.faceSrc) { state.current = look; return true; }
    if (state.current.faceSrc === look.faceSrc && state.faceReady) return true;
    let faceReady = false;
    try { faceReady = await load(look.faceSrc); } catch {}
    if (state.seq !== seq) return false;
    state.face.setAttribute('href', faceReady ? look.faceSrc : '');
    state.face.setAttribute('visibility', faceReady ? 'visible' : 'hidden');
    state.current = look;
    state.faceReady = faceReady;
    return true;
  }
  // Do not expose the old placeholder while the new body is downloading.
  // It remains available if loading actually fails or no outfit is mapped.
  clearLayer(state);
  state.fallback.hidden = true;
  const [bodyResult, faceResult] = await Promise.allSettled([
    Promise.resolve().then(() => load(look.bodySrc)),
    look.faceSrc ? Promise.resolve().then(() => load(look.faceSrc)) : Promise.resolve(false)
  ]);
  const bodyReady = bodyResult.status === 'fulfilled' && !!bodyResult.value;
  const faceReady = faceResult.status === 'fulfilled' && !!faceResult.value;
  if (state.seq !== seq) return false;
  if (!bodyReady) { restoreFallback(state); return false; }
  showLayer(wrap, state, look, faceReady);
  return true;
}
