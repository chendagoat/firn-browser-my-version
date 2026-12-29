'use strict';
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function selectOS(os) {
  const mac = os === 'mac';
  for (const b of all('[data-os]')) b.setAttribute('aria-pressed', b.dataset.os === os);
  $('.arch').textContent = mac ? 'M-series' : 'x64';
  $('.get').href = $('[data-file=' + os + ']').href;
  $('.get').setAttribute('aria-label', mac ? 'Download Firn for Apple Silicon, macOS 14 or later' : 'Download Firn for Windows 11 x64');
}
selectOS(/Mac/.test(navigator.userAgentData?.platform || navigator.platform) && !navigator.maxTouchPoints ? 'mac' : 'windows');
for (const b of all('[data-os]')) b.addEventListener('click', () => selectOS(b.dataset.os));

function menu(open) {
  $('nav').classList.toggle('open', open);
  $('.menu').setAttribute('aria-expanded', open);
}
$('.menu').onclick = () => menu(!$('nav').classList.contains('open'));
document.addEventListener('click', e => { if (!e.target.closest('.menu')) menu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('nav').classList.contains('open')) { menu(false); $('.menu').focus(); }
});

const demo = $('.browser');
const trial = $('#try');
const tabButtons = all('[data-tab]');
let stage = 'start', dragging;
const addresses = {start:'firn.local',map:'trails.local',guide:'fieldnotes.local',both:'Split view'};
function pointHint() {
  const target = $('.tabs .cue');
  if (!target) return;
  const hint = $('.hint');
  hint.style.left = (target.offsetLeft + target.offsetWidth + 5) + 'px';
  hint.style.top = (target.offsetTop + target.offsetHeight/2 - 10) + 'px';
}
new ResizeObserver(pointHint).observe($('.tabs'));
function showTab(next,reverse=false) {
  stage = demo.dataset.stage = next;
  demo.classList.toggle('reverse', reverse);
  $('.address').textContent = addresses[next];
  const cue = next === 'start' ? 'guide' : next === 'map' ? 'guide' : next === 'guide' ? 'map' : '';
  for (const btn of tabButtons) {
    const name = btn.dataset.tab;
    btn.setAttribute('aria-pressed', name === next || (next === 'both' && name !== 'start'));
    btn.classList.toggle('cue', name === cue);
  }
  pointHint();
  $('.hint span').textContent = next === 'start' ? 'Try this tab' : 'Drag this tab onto the page';
  $('.split').textContent = next === 'both' ? '◫　Close split' : '◫　Split view';
  $('.demo-foot span').textContent = next === 'both' ? 'Two tabs, side by side.' :
    next === 'start' ? 'Choose a tab to try Firn.' : 'Drag the other tab onto the page or select Split view.';
}
for (const btn of tabButtons) {
  btn.onclick = () => showTab(btn.dataset.tab);
  btn.addEventListener('dragstart', e => {
    dragging = btn.dataset.tab;
    e.dataTransfer.setData('text/plain', dragging);
    e.dataTransfer.effectAllowed = 'move';
  });
  btn.addEventListener('dragend', () => {dragging = null; demo.classList.remove('dragging');});
}
const pages = $('.pages');
pages.addEventListener('dragover', e => {
  if (!dragging) return;
  e.preventDefault();
  demo.classList.add('dragging');
  const rect = pages.getBoundingClientRect();
  $('.zone').classList.toggle('left', e.clientX < rect.left + rect.width/2);
});
pages.addEventListener('dragleave', e => {
  if (!pages.contains(e.relatedTarget)) demo.classList.remove('dragging');
});
pages.addEventListener('drop', e => {
  e.preventDefault();
  if (!dragging) return;
  const left = $('.zone').classList.contains('left');
  showTab('both', (dragging === 'map') === left);
  demo.classList.remove('dragging');
});
$('.split').onclick = () => showTab(stage === 'both' ? 'guide' : 'both');
$('.demo-foot button').onclick = () => showTab('start');
showTab(stage);
for (const swatch of all('.swatches button')) {
  swatch.onclick = () => {
    for (const b of all('.swatches button')) b.setAttribute('aria-pressed', b === swatch);
    document.documentElement.style.setProperty('--tint', swatch.style.getPropertyValue('--tint'));
  };
}

const nav = $('header');
const sections = all('.navlinks a[href^="#"]').map(a => [a, $(a.hash)]);
function onScroll() {
  const box = trial.getBoundingClientRect();
  const night = box.top <= 45 && box.bottom > 74;
  nav.classList.toggle('night', night);
  nav.classList.toggle('solid', scrollY > 30);
  for (const [a, section] of sections) {
    const {top,bottom} = section.getBoundingClientRect();
    a.classList.toggle('active', top < innerHeight*.45 && bottom > innerHeight*.45);
  }
  const progress = Math.min(1, Math.max(0, box.top / innerHeight));
  demo.style.setProperty('--scale', reduced.matches ? 1 : 1 + progress*.19);
}
onScroll();
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',onScroll);

// Use a bounded, low-resolution transparent canvas only while the forest is in view.
const hero = $('.hero'), canvas = $('.scene canvas'), ctx = canvas.getContext('2d');
const pause = $('.pause');
let width, height, paused = reduced.matches, visible = true, frame, last = 0, tick = 0;
let trail = [], rings = [];
function resize() {
  width = hero.clientWidth;
  height = hero.clientHeight;
  const ratio = Math.min(devicePixelRatio, 1.35, 1800 / width);
  canvas.width = Math.round(width*ratio); canvas.height = Math.round(height*ratio);
  ctx.setTransform(ratio,0,0,ratio,0,0);
  trail = []; rings = [];
}
resize();
new ResizeObserver(resize).observe(hero);
function point(e) {
  if (paused || e.target.closest('a,button,.picker')) return;
  const x = e.clientX, y = e.clientY - hero.getBoundingClientRect().top;
  if (y < height*.48) return;
  const prev = trail.at(-1);
  if (prev && tick - prev.t < .09 && Math.hypot(x-prev.x,y-prev.y) < 9) return;
  trail.push({x,y,t:tick,turn:Math.random()*3, side:Math.random()-.5});
  if (trail.length > 100) trail.shift();
  if ((x > width*.55 && y > height*.66 || e.type === 'pointerdown') && (!rings.length || tick-rings.at(-1).t > .18)) {
    rings.push({x,y,t:tick});
  }
}
hero.addEventListener('pointermove',point,{passive:true});
hero.addEventListener('pointerdown',point,{passive:true});
const motes = Array.from({length:50},() => [Math.random(),Math.random(),Math.random()*6.28]);
function butterfly(x,y,size,phase,shade) {
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(.4*Math.cos(phase*1.7));
  const spread = .18 + .82*Math.abs(Math.cos(phase*9));
  for(const side of [-1,1]){
    ctx.save();
    ctx.scale(side*size*spread,size);
    ctx.fillStyle=shade;ctx.strokeStyle='#573322';ctx.lineWidth=1.2/size;
    ctx.beginPath();
    ctx.moveTo(0,.1);ctx.bezierCurveTo(.27,-.95,1.32,-1.15,.9,-.2);
    ctx.quadraticCurveTo(.72,.13,.46,.14);
    ctx.bezierCurveTo(.84,.7,.24,1,0,.38);
    ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#fff8cf';ctx.beginPath();ctx.arc(.74,-.46,.11,0,7);ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle='#36281a';ctx.beginPath();ctx.ellipse(0,0,1.2,size*.54,0,0,7);ctx.fill();ctx.restore();
}
function paint(now) {
  frame = requestAnimationFrame(paint);
  if (now-last < 32) return;
  tick += Math.min(.056,(now-last)/1000); last=now;
  ctx.clearRect(0,0,width,height);
  for(const [u,v,p] of motes) {
    ctx.globalAlpha=.32+.28*Math.sin(tick*1.6+p);
    ctx.fillStyle='#fffeca';ctx.beginPath();
    ctx.arc(u*width+26*Math.cos(tick*.52+p),height*(.47+v*.5)+19*Math.sin(tick*.83+p),.8+v*1.7,0,7);ctx.fill();
  }
  rings = rings.filter(r => tick-r.t<1.4);
  for(const r of rings){
    const age = tick-r.t;
    ctx.globalAlpha = .84*(1-age/1.4);ctx.strokeStyle='#fff9c8';ctx.lineWidth=1.6;
    ctx.beginPath();ctx.ellipse(r.x,r.y,5+age*46,2+age*13,0,0,7);ctx.stroke();
  }
  trail = trail.filter(a => tick-a.t<2.2);
  for(const item of trail){
    const age=tick-item.t;
    ctx.save();ctx.globalAlpha=Math.min(1,(2.2-age)*.76);
    ctx.translate(item.x+age*15*item.side,item.y+age*age*9);
    ctx.rotate(item.turn+age*2*item.side);ctx.scale(1-age*.35,1-age*.35);
    ctx.beginPath();ctx.moveTo(-8,0);ctx.quadraticCurveTo(0,-8,8,0);ctx.quadraticCurveTo(0,7,-8,0);
    ctx.fillStyle=item.side>0?'#ffe16c':'#c5ed86';ctx.fill();ctx.restore();
  }
  ctx.globalAlpha=1;
  butterfly(width*.265+width*.052*Math.sin(tick*.54),height*.744+height*.036*Math.sin(tick*1.53)+9*Math.sin(tick*3),13,tick,'#ff932e');
  butterfly(width*.455+width*.068*Math.cos(tick*.44),height*.65+height*.032*Math.cos(tick*1.4),8,tick+.45,'#fff6c3');
  butterfly(width*.84+width*.024*Math.sin(tick*.78),height*.71+height*.055*Math.sin(tick*1.1),10,tick+3,'#ffd35c');
}
function animate(){
  cancelAnimationFrame(frame);
  document.body.classList.toggle('paused',paused);
  pause.title = paused ? 'Play animations' : 'Pause animations';
  pause.setAttribute('aria-label',pause.title);
  if(visible && !paused && !document.hidden){last=performance.now();frame=requestAnimationFrame(paint);}
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;animate()}).observe(hero);
pause.onclick=()=>{paused=!paused;animate()};
document.addEventListener('visibilitychange',animate);
reduced.addEventListener('change',()=>{paused=reduced.matches;onScroll();animate();});
animate();
