// Five compatible outfit bodies share face coordinates. The independent
// autumn outfit is a complete illustration and does not use the face layers.
const BASE = './assets/portraits/';
const OUTFITS = Object.freeze({
  prologue: 'summer', classroom: 'school', line: 'school', habit: 'school', rain: 'school',
  confession: 'yukata', festival: 'school', christmas: 'winter', birthday: 'winter',
  ordinary: 'school', anniversary: 'school', 'first-date': 'autumn-casual', 'movie-date': 'autumn-casual'
});
const EXPRESSIONS = new Set(['neutral', 'smile', 'happy', 'surprised', 'confused', 'worried', 'angry', 'shy', 'sleepy', 'serious', 'wry', 'plead', 'jealous', 'moved', 'bliss', 'tease', 'blink', 'wink']);
const BAREFOOT = '海浪一層一層退回去。星野把鞋提在手上，沿著潮線慢慢走。';
const NS = 'http://www.w3.org/2000/svg';
const states = new WeakMap();
const imageCache = new Map();

// Nothing is stored in saves: the current chapter/cursor always reconstructs it.
export function portraitForNode(chapter, index, expression) {
  if (!chapter || !Array.isArray(chapter.nodes) || !Number.isInteger(index) || index < -1 || index >= chapter.nodes.length) return null;
  let outfit = OUTFITS[chapter.id] || null;
  if (chapter.id === 'sea') {
    const sand = chapter.nodes.findIndex(node => node.type === 'scene' && node.location === '海灣沙灘');
    const barefoot = chapter.nodes.findIndex(node => node.text === BAREFOOT);
    // A title represents the chapter; during the scene, sandals must precede the barefoot cue.
    outfit = sand >= 0 && barefoot > sand && (index === -1 || index >= sand && index < barefoot) ? 'beach' : null;
  }
  if (!outfit) return null;
  let face = expression || chapter.nodes[index]?.expression || 'neutral';
  if (face === 'soft') face = 'neutral';
  if (!EXPRESSIONS.has(face)) face = 'neutral';
  if (outfit === 'autumn-casual') {
    return { outfit, expression: face, bodySrc: BASE + 'outfits/' + outfit + '.webp', faceSrc: null, standalone: true, width: 832, height: 1248 };
  }
  return { outfit, expression: face, bodySrc: BASE + 'outfits/' + outfit + '.webp', faceSrc: BASE + 'faces/' + face + '.webp' };
}

function preload(src, document) {
  if (imageCache.has(src)) return imageCache.get(src);
  const promise = new Promise(resolve => {
    const image = new document.defaultView.Image();
    image.onload = () => resolve(true);
    image.onerror = () => resolve(false);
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
