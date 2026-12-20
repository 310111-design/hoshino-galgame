import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { STORY } from '../src/story.js';
import { portraitForNode, renderPortrait } from '../src/portrait.js';
import { imageDimensions } from '../scripts/import-assets.mjs';

const chapter = id => STORY.find(value => value.id === id);
class Element {
  constructor(name, document) { this.name = name; this.ownerDocument = document; this.attrs = {}; this.children = []; this.parent = null; this.hidden = false; }
  setAttribute(name, value) { this.attrs[name] = String(value); }
  append(...nodes) { for (const node of nodes) { node.parent = this; this.children.push(node); } }
  remove() { if (this.parent) this.parent.children = this.parent.children.filter(node => node !== this); this.parent = null; }
  querySelector(selector) { return selector === '#hoshino-portrait' ? this.fallback : null; }
}
function createWrap() {
  const doc = { createElementNS: (_, name) => new Element(name, doc) };
  const wrap = new Element('div', doc);
  wrap.fallback = new Element('img', doc);
  wrap.append(wrap.fallback);
  return wrap;
}
const ready = async () => true;
const layer = wrap => wrap.children.find(node => node.attrs.class === 'layered-portrait');

test('以章節及游標重建服裝，缺合適圖時回退；不需要改存檔', () => {
  for (const [id, index, outfit] of [['prologue',3,'summer'],['classroom',1,'school'],['confession',2,'yukata'],['festival',2,'school'],['christmas',2,'winter'],['birthday',6,'winter'],['ordinary',1,'school']]) {
    assert.equal(portraitForNode(chapter(id),index)?.outfit,outfit);
    assert.deepEqual(portraitForNode(chapter(id),index),portraitForNode(chapter(id),index));
  }
  for (const id of ['first-date','movie-date']) assert.equal(portraitForNode(chapter(id),2)?.outfit,'autumn-casual');
  assert.equal(portraitForNode(chapter('march'),2)?.outfit,'spring-casual');
  assert.equal(portraitForNode(chapter('classroom'),-1)?.outfit,'school');
  assert.equal(portraitForNode(chapter('sea'),-1)?.outfit,'beach');
  assert.equal(portraitForNode(chapter('first-date'),-1)?.outfit,'autumn-casual');
  assert.equal(portraitForNode(chapter('march'),-1)?.outfit,'spring-casual');
  assert.equal(portraitForNode(chapter('classroom'),-2),null);
});

test('海邊服在沙灘脫鞋後切換赤腳，步道及返程恢復穿鞋', () => {
  const sea = chapter('sea');
  const barefoot = sea.nodes.findIndex(node => node.text?.includes('星野把鞋提在手上'));
  const leave = sea.nodes.findIndex((node, index) => index > barefoot && node.type === 'scene');
  assert.ok(barefoot > 0 && leave > barefoot);
  assert.equal(portraitForNode(sea,4),null);
  assert.equal(portraitForNode(sea,5)?.outfit,'beach');
  assert.equal(portraitForNode(sea,barefoot-1)?.outfit,'beach');
  assert.equal(portraitForNode(sea,barefoot)?.outfit,'beach-barefoot');
  assert.equal(portraitForNode(sea,leave-1)?.outfit,'beach-barefoot');
  assert.equal(sea.nodes[leave].location,'海濱步道');
  assert.equal(portraitForNode(sea,leave)?.outfit,'beach');
  for (const text of ['你今天陪我走了很久。','因為海邊很吵，想睡也睡不著。','到了再叫我。']) {
    const index = sea.nodes.findIndex(node => node.text === text);
    assert.ok(index > leave, text);
    assert.equal(portraitForNode(sea,index)?.outfit,'beach',text);
  }
  const choice = sea.nodes.findIndex((node, index) => index > leave && node.type === 'choice');
  assert.ok(choice > leave);
  for (const option of sea.nodes[choice].options) {
    assert.equal(portraitForNode(sea,choice,option.expression)?.outfit,'beach',option.label);
  }
  const memory = sea.nodes.findIndex((node, index) => index > leave && node.type === 'memory');
  assert.ok(memory > leave);
  assert.equal(portraitForNode(sea,memory),null);
  const elsewhere = {...sea,nodes:sea.nodes.map((node, index) => index === leave ? {...node,location:'其他地點'} : node)};
  assert.equal(portraitForNode(elsewhere,leave),null);
  const future = {...sea,nodes:[...sea.nodes.slice(0,leave+2),{type:'scene',background:'classroom',location:'教室'},...sea.nodes.slice(leave+2)]};
  assert.equal(portraitForNode(future,leave+2),null);
  assert.equal(portraitForNode({...sea,nodes:sea.nodes.filter((_,index) => index!==barefoot)},6),null);
});

test('表情支援劇本與選項注入，未知值回退普通表情', () => {
  assert.equal(portraitForNode(chapter('classroom'),1,'soft').expression,'neutral');
  assert.equal(portraitForNode(chapter('classroom'),1,'happy').expression,'happy');
  assert.equal(portraitForNode(chapter('classroom'),1,'unknown').expression,'neutral');
  for (const c of STORY) for (let i=0;i<c.nodes.length;i++) {
    const node = c.nodes[i];
    for (const e of [node.expression,...(node.options || []).map(option=>option.expression)].filter(Boolean)) {
      const result = portraitForNode(c,i,e);
      if (result) assert.notEqual(result.expression === 'neutral' && e !== 'soft' && e !== 'neutral',true,c.id+':'+i+' '+e);
    }
  }
});

test('圖檔尺寸與透明通道符合共同座標', async () => {
  const names = ['school','yukata','winter','summer','beach'];
  const faces = ['neutral','smile','happy','surprised','confused','worried','angry','shy','sleepy','serious','wry','plead','jealous','moved','bliss','tease','blink','wink'];
  for (const [group, ids, expected] of [['outfits',names,{width:1024,height:2020}],['faces',faces,{width:256,height:250}]]) for (const id of ids) {
    const bytes = await readFile(new URL('../src/assets/portraits/'+group+'/'+id+'.webp',import.meta.url));
    assert.deepEqual(imageDimensions(bytes,'.webp'),expected,group+'/'+id);
    assert.equal(bytes.toString('ascii',12,16),'VP8X');
    assert.ok((bytes[20] & 0x10)!==0,group+'/'+id+' must have an alpha channel');
  }
});

test('秋日私服完整立繪使用自己的座標且不套用其他表情', async () => {
  const look = portraitForNode(chapter('first-date'),2,'shy');
  assert.equal(look.standalone,true);
  assert.equal(look.faceSrc,null);
  const bytes = await readFile(new URL('../src/assets/portraits/outfits/autumn-casual.webp',import.meta.url));
  assert.deepEqual(imageDimensions(bytes,'.webp'),{width:832,height:1248});
  assert.equal(bytes.toString('ascii',12,16),'VP8X');
  assert.ok((bytes[20] & 0x10)!==0,'autumn outfit must have alpha');
  const wrap = createWrap();
  const requests = [];
  const loadImage = async src => { requests.push(src); return true; };
  assert.equal(await renderPortrait(wrap,chapter('first-date'),2,{expression:'shy',loadImage}),true);
  const first = layer(wrap);
  assert.equal(first.attrs.viewBox,'0 0 832 1248');
  assert.equal(first.children.length,1);
  assert.match(first.children[0].attrs.href,/autumn-casual\.webp$/);
  assert.equal(await renderPortrait(wrap,chapter('first-date'),2,{expression:'happy',loadImage}),true);
  assert.equal(layer(wrap),first);
  assert.deepEqual(requests,['./assets/portraits/outfits/autumn-casual.webp']);
  assert.equal(await renderPortrait(wrap,chapter('movie-date'),2,{loadImage}),true);
  assert.equal(layer(wrap),first);
});

test('春日尾聲使用透明單張私服，表情切換不疊舊臉', async () => {
  const look = portraitForNode(chapter('march'),2,'happy');
  assert.equal(look.standalone,true);
  assert.equal(look.faceSrc,null);
  const bytes = await readFile(new URL('../src/assets/portraits/outfits/spring-casual.webp',import.meta.url));
  assert.deepEqual(imageDimensions(bytes,'.webp'),{width:832,height:1248});
  assert.equal(bytes.toString('ascii',12,16),'VP8X');
  assert.ok((bytes[20] & 0x10)!==0,'spring outfit must have alpha');
  const wrap = createWrap();
  const requests = [];
  const loadImage = async src => { requests.push(src); return true; };
  assert.equal(await renderPortrait(wrap,chapter('march'),2,{expression:'happy',loadImage}),true);
  const first = layer(wrap);
  assert.equal(first.attrs.viewBox,'0 0 832 1248');
  assert.equal(first.children.length,1);
  assert.match(first.children[0].attrs.href,/spring-casual\.webp$/);
  assert.equal(await renderPortrait(wrap,chapter('march'),2,{expression:'shy',loadImage}),true);
  assert.equal(layer(wrap),first);
  assert.deepEqual(requests,['./assets/portraits/outfits/spring-casual.webp']);
});

test('赤腳海邊立繪使用透明單張圖，並不疊加舊表情', async () => {
  const sea = chapter('sea');
  const line = sea.nodes.findIndex(node => node.text === '我有幾個想法。不過如果每天都要出門，就太累了。');
  const look = portraitForNode(sea,line,'soft');
  assert.equal(look.outfit,'beach-barefoot');
  assert.equal(look.standalone,true);
  assert.equal(look.faceSrc,null);
  const bytes = await readFile(new URL('../src/assets/portraits/outfits/beach-barefoot.webp',import.meta.url));
  assert.deepEqual(imageDimensions(bytes,'.webp'),{width:832,height:1248});
  assert.equal(bytes.toString('ascii',12,16),'VP8X');
  assert.ok((bytes[20] & 0x10)!==0,'barefoot portrait must have alpha');
  const wrap = createWrap();
  const requests = [];
  assert.equal(await renderPortrait(wrap,sea,line,{loadImage:async src => {requests.push(src);return true;}}),true);
  assert.equal(layer(wrap).children.length,1);
  assert.match(layer(wrap).children[0].attrs.href,/beach-barefoot\.webp$/);
  assert.deepEqual(requests,['./assets/portraits/outfits/beach-barefoot.webp']);
});

test('載入完成後顯示立繪，表情更新不會重建身體', async () => {
  const wrap = createWrap();
  assert.equal(await renderPortrait(wrap,chapter('classroom'),1,{expression:'soft',loadImage:ready}),true);
  assert.equal(wrap.fallback.hidden,true);
  const first = layer(wrap);
  assert.equal(first.attrs.viewBox,'0 0 1024 2020');
  assert.deepEqual(Object.fromEntries(['x','y','width','height'].map(key=>[key,first.children[1].attrs[key]])),{x:'384',y:'262',width:'256',height:'250'});
  assert.equal(await renderPortrait(wrap,chapter('classroom'),1,{expression:'happy',loadImage:ready}),true);
  assert.equal(layer(wrap),first);
  assert.match(first.children[1].attrs.href,/happy\.webp$/);
});

test('身體缺圖退回舊圖，臉缺圖保留身體且可在後續重試', async () => {
  const a = createWrap();
  assert.equal(await renderPortrait(a,chapter('classroom'),1,{loadImage:async src=>!src.includes('/outfits/')}),false);
  assert.equal(a.fallback.hidden,false);
  assert.equal(layer(a),undefined);
  const b = createWrap();
  assert.equal(await renderPortrait(b,chapter('classroom'),1,{loadImage:async src=>{if(src.includes('/faces/'))throw Error('missing'); return true;}}),true);
  assert.equal(b.fallback.hidden,true);
  assert.equal(layer(b).children[1].attrs.visibility,'hidden');
  await renderPortrait(b,chapter('classroom'),1,{loadImage:ready});
  assert.equal(layer(b).children[1].attrs.visibility,'visible');
});

test('新立繪載入期間不閃出舊 SVG，失敗時才回退', async () => {
  const wrap = createWrap();
  let finish;
  const body = new Promise(resolve => { finish = resolve; });
  const loading = renderPortrait(wrap,chapter('classroom'),1,{loadImage:src=>src.includes('/outfits/')?body:ready()});
  assert.equal(wrap.fallback.hidden,true);
  assert.equal(layer(wrap),undefined);
  finish(false);
  assert.equal(await loading,false);
  assert.equal(wrap.fallback.hidden,false);
});

test('換裝載入時不顯示舊圖，較早的失敗不會覆蓋新立繪', async () => {
  const wrap = createWrap();
  await renderPortrait(wrap,chapter('classroom'),1,{loadImage:ready});
  let finish;
  const body = new Promise(resolve => { finish = resolve; });
  const slow = renderPortrait(wrap,chapter('birthday'),6,{loadImage:src=>src.includes('/outfits/')?body:ready()});
  assert.equal(wrap.fallback.hidden,true);
  assert.equal(layer(wrap),undefined);
  assert.equal(await renderPortrait(wrap,chapter('confession'),2,{loadImage:ready}),true);
  finish(false);
  assert.equal(await slow,false);
  assert.equal(wrap.fallback.hidden,true);
  assert.match(layer(wrap).children[0].attrs.href,/yukata\.webp$/);
});

test('較早的非同步載入不能覆寫較晚的場景或 fallback', async () => {
  const wrap = createWrap();
  let resolveBody;
  const slowBody = new Promise(resolve => { resolveBody = resolve; });
  const pending = renderPortrait(wrap,chapter('classroom'),1,{loadImage:src=>src.includes('/outfits/')?slowBody:ready()});
  await renderPortrait(wrap,chapter('sea'),4,{loadImage:ready});
  resolveBody(true);
  assert.equal(await pending,false);
  assert.equal(wrap.fallback.hidden,false);
  assert.equal(layer(wrap),undefined);
});


test('首頁使用透明角色原圖，載入失敗時只退回一次 SVG', async () => {
  const bytes = await readFile(new URL('../src/assets/portraits/hero.webp',import.meta.url));
  assert.deepEqual(imageDimensions(bytes,'.webp'),{width:832,height:1248});
  assert.ok((bytes[20] & 0x10)!==0,'hero must have alpha');
  const html = await readFile(new URL('../src/index.html',import.meta.url),'utf8');
  const home = html.match(/<div class="home-illustration"[\s\S]*?<\/div>/)?.[0];
  assert.ok(home?.includes('src="./assets/portraits/hero.webp"'));
  const handler = home.match(/onerror="([^"]+)"/)?.[1];
  assert.ok(handler);
  const image = { src: './assets/portraits/hero.webp', onerror: handler };
  new Function(handler).call(image);
  assert.equal(image.src,'./assets/hoshino.svg');
  assert.equal(image.onerror,null);
});


test('章節標題依服裝顯示，未覆蓋的場景立即退回 SVG', async () => {
  const wrap = createWrap();
  assert.equal(await renderPortrait(wrap,chapter('classroom'),-1,{loadImage:ready}),true);
  assert.match(layer(wrap).children[0].attrs.href,/school\.webp$/);
  assert.equal(wrap.fallback.hidden,true);
  assert.equal(await renderPortrait(wrap,chapter('march'),-1,{loadImage:ready}),true);
  assert.match(layer(wrap).children[0].attrs.href,/spring-casual\.webp$/);
  assert.equal(await renderPortrait(wrap,chapter('sea'),4,{loadImage:ready}),false);
  assert.equal(wrap.fallback.hidden,false);
  assert.equal(layer(wrap),undefined);
});
