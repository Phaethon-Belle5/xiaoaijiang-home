import { createMorph } from './morphicons/dom.js';
import { ICONS } from './gallery-icons.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const icons = new Map();
let themeEntries = [];

function currentThemeIcon(){
  return document.documentElement.getAttribute('data-theme') === 'light' ? ICONS.sun : ICONS.moon;
}

function mount(host){
  if(icons.has(host)) return icons.get(host);
  const key = host.dataset.mi;
  const icon = key === 'theme' ? currentThemeIcon() : ICONS[key];
  if(!icon) return null;
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  const path = document.createElementNS(SVG_NS, 'path');
  svg.appendChild(path);
  host.replaceChildren(svg);
  let morph;
  try{ morph = createMorph(path, icon, { reducedMotion: 'user' }); }
  catch(err){ console.warn('[gallery-ui] morphicons:', err); return null; }
  const entry = { host, key, morph };
  icons.set(host, entry);
  return entry;
}

document.querySelectorAll('.ui-ic[data-mi]').forEach(host => {
  const e = mount(host);
  if(e && e.key === 'theme') themeEntries.push(e);
});

/* 主题图标：跟 data-theme 同步 morph (moon <-> sun) */
function syncThemeIcon(){
  themeEntries.forEach(e => {
    try{ e.morph.morphTo(currentThemeIcon(), 'smooth'); }
    catch(err){ console.warn('[gallery-ui] theme morph:', err); }
  });
}
new MutationObserver(syncThemeIcon).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

/* ===== 分段控件：指示块定量 + 键盘方向键 ===== */
const segs = [...document.querySelectorAll('.seg')];

function syncSeg(seg){
  const ind = seg.querySelector('.seg-ind');
  if(!ind) return;
  const on = seg.querySelector(':scope > .opt.on');
  if(!on || !on.offsetWidth){ ind.style.width = '0px'; return; }
  ind.style.width = on.offsetWidth + 'px';
  ind.style.left = on.offsetLeft + 'px';
}
function syncAll(){ segs.forEach(syncSeg); }

function syncTabs(){
  const seg = document.querySelector('.view-tabs');
  if(seg) syncSeg(seg);
}

function setMemTab(tab){
  const seg = document.getElementById('memLaunch');
  if(!seg) return;
  seg.querySelectorAll(':scope > .opt').forEach(o => {
    const on = o.dataset.mem === tab;
    o.classList.toggle('on', on);
    o.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  syncSeg(seg);
}

let tripLit = false;
function setTrip(on){
  on = !!on;
  if(on === tripLit) return;
  tripLit = on;
  const host = document.querySelector('#tripBtn .ui-ic');
  const e = host && icons.get(host);
  if(!e) return;
  try{ e.morph.morphTo(on ? ICONS.x : ICONS.play, 'snappy'); }
  catch(err){ console.warn('[gallery-ui] trip morph:', err); }
}

segs.forEach(seg => {
  seg.addEventListener('click', ev => {
    const o = ev.target.closest && ev.target.closest('.opt');
    if(o && seg.contains(o)) requestAnimationFrame(() => syncSeg(seg));
  });
  seg.addEventListener('keydown', ev => {
    if(ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
    const opts = [...seg.querySelectorAll(':scope > .opt')];
    const i = opts.indexOf(document.activeElement);
    if(i < 0) return;
    ev.preventDefault();
    const next = opts[(i + (ev.key === 'ArrowRight' ? 1 : -1) + opts.length) % opts.length];
    next.focus({ preventScroll: true });
    next.click();
  });
});

/* 按下反馈（.pressing → scale .95） */
document.addEventListener('pointerdown', ev => {
  const o = ev.target.closest && ev.target.closest('.opt');
  if(o) o.classList.add('pressing');
});
['pointerup', 'pointercancel', 'blur'].forEach(t => addEventListener(t, () => {
  document.querySelectorAll('.opt.pressing').forEach(o => o.classList.remove('pressing'));
}));

window.addEventListener('resize', syncAll, { passive: true });
if(document.fonts && document.fonts.ready) document.fonts.ready.then(syncAll);
if('ResizeObserver' in window){
  const ro = new ResizeObserver(es => { es.forEach(e => { if(e.target.classList && e.target.classList.contains('seg')) syncSeg(e.target); }); });
  segs.forEach(s => ro.observe(s));
}

window.__galleryUI = { syncTabs, setMemTab, setTrip };
requestAnimationFrame(syncAll);
