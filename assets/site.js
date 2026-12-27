(() => {
  const root = document.documentElement;
  const modes = ['engineering','showcase','studio'];
  const preference = p => modes.includes(p) || p === 'auto' ? p : 'showcase';
  let pref = 'showcase';
  try { pref = preference(localStorage.getItem('par-mode')); } catch {}
  const scheduled = hour => hour >= 6 && hour < 11 ? 'engineering' : hour >= 11 && hour < 18 ? 'showcase' : 'studio';
  const buttons = [...document.querySelectorAll('[data-choice]')];
  const out = document.querySelector('[data-mode-status]');
  function refresh() {
    const h = new Date().getHours();
    const active = pref === 'auto' ? scheduled(h) : pref;
    if (root.dataset.mode !== active) root.dataset.mode = active;
    root.toggleAttribute('data-late',h >= 23 || h < 6);
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.choice === pref)));
    if (out) {
      const current = buttons.find(b => b.dataset.choice === active);
      const caption = (pref === 'auto' ? out.dataset.auto : out.dataset.manual) + ' · ' + (current?.textContent || active);
      if (out.textContent !== caption) out.textContent = caption;
    }
    document.querySelectorAll('img[data-src]').forEach(img => {
      img.loading = 'lazy';
      img.src = img.dataset.src;
      img.removeAttribute('data-src');
    });
  }
  buttons.forEach(b => b.addEventListener('click', () => {
    pref = b.dataset.choice;
    try { localStorage.setItem('par-mode',pref); } catch {}
    refresh();
  }));
  refresh();
  setInterval(refresh,15000);
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('storage',e => {
    if (e.key === 'par-mode' || e.key === null) {
      pref = preference(e.newValue);
      refresh();
    }
  });
  document.querySelectorAll('.gallery').forEach(g=>{const f=g.querySelector('.feature'),im=f.querySelector('img'),cap=f.querySelector('figcaption');g.querySelectorAll('.thumbs button').forEach(b=>b.addEventListener('click',()=>{const t=b.querySelector('img');im.src=t.currentSrc||t.src||t.dataset.src;im.alt=t.alt;cap.textContent=b.dataset.caption;g.querySelectorAll('.thumbs button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))}));f.querySelector('button').addEventListener('click',()=>{const d=document.querySelector('#lightbox');const i=d.querySelector('img');i.src=im.currentSrc||im.src;i.alt=im.alt;d.querySelector('[data-caption]').textContent=cap.textContent;typeof d.showModal==='function'?d.showModal():d.setAttribute('open','')})});const dialog=document.querySelector('#lightbox');dialog.querySelector('button').addEventListener('click',()=>typeof dialog.close==='function'?dialog.close():dialog.removeAttribute('open'));dialog.addEventListener('click',e=>{if(e.target===dialog){if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open')}});
})();
;(()=>{
 const root=document.documentElement,en=root.lang.startsWith('en');
 const box=document.createElement('span');
 box.className='sound';
 box.innerHTML='<button type="button"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path/></svg></button><span><input type="range" min="0" max="100"><output></output></span>';
 document.querySelector('.nav .lang').after(box);
 const btn=box.querySelector('button'),slider=box.querySelector('input'),audio=new Audio();
 const get=k=>{try{return localStorage.getItem(k)}catch{}};
 const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
 audio.loop=true;audio.preload='none';
 slider.value=get('par-volume')??30;
 slider.setAttribute('aria-label',en?'Volume':'Громкость');
 function draw(){
  const on=!audio.paused;
  btn.setAttribute('aria-pressed',String(on));
  btn.setAttribute('aria-label',en?'Music':'Музыка');
  btn.title=on?(en?'Pause':'Выключить музыку'):(get('par-sound')==='on'?(en?'Resume':'Продолжить музыку'):(en?'Play':'Включить музыку'));
  box.querySelector('path:last-child').setAttribute('d',on&&audio.volume?'M16 9q3 3 0 6M19 6q6 6 0 12':'M16 10l5 5m0-5-5 5');
 }
 function volume(){audio.volume=slider.value/100;box.querySelector('output').value=slider.value+'%';draw()}
 slider.oninput=()=>{volume();save('par-volume',slider.value)};
 volume();
 let mode;
 function sync(){
  if(mode===root.dataset.mode)return;
  const resume=!audio.paused;
  mode=root.dataset.mode;
  audio.src='/assets/'+mode+'.mp3';
  if(resume)audio.play().catch(draw);
 }
 new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-mode']});
 audio.onplaying=()=>{save('par-sound','on');draw()};
 audio.onpause=draw;
 btn.onclick=e=>{
  if(e.pointerType==='touch'||matchMedia('(hover:none)').matches)box.classList.add('expanded');
  if(audio.paused){sync();audio.play().catch(draw)}
  else{audio.pause();save('par-sound','off')}
 };
 document.addEventListener('pointerdown',e=>{if(!box.contains(e.target))box.classList.remove('expanded')});
 box.onkeydown=e=>{if(e.key==='Escape'){box.classList.remove('expanded');btn.focus()}};
})();
