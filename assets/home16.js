/* Home page reel. Only set an MP4 source when a visitor reaches the film. */
(() => {
  const box = document.querySelector('.reel16');
  if (!box) return;
  const root = document.documentElement;
  const q = s => box.querySelector(s);
  const ru = root.lang === 'ru';
  const t = (a,b) => ru ? a : b;
  const image = q('img'), video = q('video'), label = q('.text16'), line = q('.line16');
  const controls = q('.player16'), tabs = q('.format16');
  const pause = q('[data-do=toggle]'), expand = q('[data-do=expand]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const lite = !!navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType || '');
  root.toggleAttribute('data-light16', lite || navigator.deviceMemory <= 2 || navigator.hardwareConcurrency <= 2);
  image.addEventListener('load', () => image.classList.add('is-loaded'));
  const photos = [
    ['novolikeevo-building-render-1', 'Здание в разрезе · концепция', 'Building cutaway · concept'],
    ['novolikeevo-render-section','Узел фундамента','Foundation detail'],
    ['mep-bim','Координация инженерных систем','Building services coordination'],
    ['mep-heat','Тепловой пункт · визуализация','Heat substation · render'],
    ['officecase-lounge','Интерьер приёмной · концепция','Reception · interior concept'],
    ['ilet-1','Архитектура храма · визуализация','Church design · render']
  ];
  const plans = [
    ['plates/novolikeevo-general-plan','План фундаментов','Foundation plan'],
    ['plates/novolikeevo-rebar-axon','Армирование · аксонометрия','Reinforcement · axonometric view'],
    ['plates/officecase-elevations','Развёртки стен переговорной','Meeting room elevations'],
    ['plates/steel-plan','Металлоконструкции · план','Steelwork plan'],
    ['plates/lift-plan','Лифтовая шахта · план','Lift shaft plan']
  ];
  const evening = [photos[4], ['officecase-meeting','Переговорная · концепция','Meeting room · concept'], photos[3], photos[0], photos[5]];
  const modelLink = q('.l1-reel-link');
  const lift = {
    key:'l1/showcase', poster:'l1/overview', name:t('Лифт Л-1','L-1 lift'),
    cues:[
      [0,'3 000 кг · Три остановки','3,000 kg · Three stops'],
      [3.5,'Устройство шахты','Exploded view'],
      [9,'Опора колонны','Column base'],[11,'Стык ригеля','Beam connection'],
      [16,'Стена и экран','Wall and screen'],[20,'Контур огнезащиты','Fire protection allowance'],
      [22,'Разрез у колонны','Section at column'],[25.5,'Стальной каркас','Steel frame'],
      [30,'В 3D работает вызов по кнопке','Working call buttons in 3D'],
      [34,'Табло над дверью','Landing indicator'],[36,'LCD в кабине','In-car display'],
      [38.5,'Прибытие на этаж','Arrival'],[42,'Сборка шахты','Shaft assembly']
    ]
  };
  const sunset = {
    key:'architecture/sunset', exterior:true, name:t('Храм в селе Илеть','Church in Ilet'),
    cues:[
      [0,'Апсиды и боковой фасад на закате','Apses and side façade at sunset'],
      [5.5,'Колокольня и главный вход','Bell tower and main entrance'],
      [9.5,'Главы храма','Domes in detail'],
      [14,'Апсиды в закатном свете','Apses in the evening light'],
      [18,'Вид на участок с высоты','Aerial view of the grounds']
    ]
  };
  const films = [
    lift, sunset,
    {key:'build16', name:t('Здание','Building'), cues:[
      [0,'Фундаменты','Foundations'],[1.8,'Несущий каркас','Structural frame'],
      [5.4,'Инженерные системы','Building services'],[8.25,'Фасады и кровля','Façade and roof']
    ]},
    {key:'garage16', name:t('Гараж','Garage'), cues:[
      [0,'Фундаменты и плита','Foundations and slab'],[2.2,'Стальные фермы','Steel trusses'],
      [4.9,'Освещение и разметка','Lighting and floor markings'],[7.5,'Ворота и кровля','Doors and roof']
    ]},
    {key:'heat16', name:t('ИТП','Heat substation'), cues:[
      [0,'Оборудование и рамы','Equipment and frames'],[3.1,'Подающий и обратный коллекторы','Supply and return headers'],
      [6.2,'Обвязка и арматура','Piping and valves'],[9.3,'Общая компоновка','Overall layout']
    ]},
    {key:'lift16', poster:'plates/lift-plan', name:t('Лифт','Lift'), cues:[
      [0,'Шахта и этажные площадки','Shaft and landings'],[2.2,'Закрытие дверей','Doors closing'],
      [3.4,'Кабина и противовес','Car and counterweight'],[8.4,'Прибытие на этаж','Arrival at the landing']
    ]}
  ];
  // Pair the church still with its clip in Auto, keeping the Photos tab in its original order.
  const mixed = [photos[0], photos[5], ...photos.slice(1,5)].flatMap((photo,i) => [photo,films[i]]);
  const exteriors = {
    day: [
      [0,'Храм в селе Илеть','Church in Ilet village'],
      [5.8,'Вход и колокольня','Entrance and bell tower'],
      [11,'Боковой фасад','Side elevation'],[15.8,'Апсиды','Apses']
    ],
    sunset: sunset.cues,
    house: [
      [0,'Планы, фасад и разрез','Floor plans, elevation and section'],
      [4,'От подвала до кровли','From basement to roof'],
      [10.6,'Этажи и перекрытия','Floors and slabs'],
      [15.8,'Двор и газон · Концепция благоустройства','Garden and lawn · Landscape concept']
    ]
  };
  const tours = {
    'classic-meeting': [
      [0,'Переговорный стол на 16 мест','A table for 16'],
      [4.6,'Мониторы и микрофоны участников','Monitors and microphones'],
      [12.4,'Место председателя','Chairperson’s seat']
    ],
    'classic-office': [
      [0,'Вид от входа','View from the entrance'],
      [4,'Места для посетителей','Guest seating'],
      [8,'Рабочее место руководителя','Executive desk'],
      [13.5,'Вид из-за стола','View from behind the desk']
    ],
    'classic-lounge': [
      [0,'Приёмная перед переговорной','Outside the meeting room'],
      [4.3,'Зона ожидания','Waiting area'],
      [8.8,'Кофейная зона','Coffee station'],
      [12.1,'Вид на вход','View towards the entrance']
    ],
    'modern-meeting': [
      [0,'Переговорная на 10 мест','Meeting room for ten'],
      [4.7,'Экран и камера для видеосвязи','Display and conference camera'],
      [11.4,'Стеклянная перегородка','Glass partition'],
      [14,'Вид с торца стола','View from the head of the table']
    ],
    'modern-office': [
      [0,'Кабинет с панорамными окнами','Office with floor-to-ceiling windows'],
      [4.6,'Рабочий стол и места для гостей','Desk and visitor seating'],
      [10.5,'Зона для беседы','Lounge seating']
    ],
    'modern-lounge': [
      [0,'Офис и зона отдыха','Office and lounge'],
      [4.4,'Мягкая мебель и медиаэкран','Lounge seating and display'],
      [9.4,'Переговорная за стеклом','Glass-walled meeting room'],
      [13.4,'Рабочие места у окон','Desks by the windows']
    ]
  };
  const watch = document.getElementById('watch16');
  const title = film => film === sunset ? t('Храм в селе Илеть на закате · 3D-визуализация','Church in Ilet at sunset · 3D render')
    : film.l1 || film.tour || film.exterior ? film.name : film === lift
    ? t('Грузовой лифт Л-1 · Обзор','L-1 goods lift · Overview')
    : film.name + t(' · 3D-концепция',' · 3D concept');
  const mediaURL = (key, ext) => '/assets/' + key + ext + (key === sunset.key ? '?v=apse1' : '');
  const poster = slide => mediaURL(slide.poster || slide.key || slide[0], '.webp');
  const source = film => mediaURL(film.key, '.mp4');
  function caption(film, time) {
    const cue = film.cues.filter(c => c[0] <= time).pop();
    return cue[ru?1:2];
  }
  function unload(player) {
    if (!player.hasAttribute('src')) return;
    player.pause();
    player.removeAttribute('src');
    player.load();
  }
  const sessionKey = 'par-reel-format';
  let format = 'auto';
  try {
    const saved = localStorage.getItem(sessionKey);
    if (['video','images','auto'].includes(saved)) format = saved;
  } catch {}
  let mode, list, index = 0, progress, failed = false, inView = false;
  let stopped = motion.matches || lite, ticket = 0;
  let watchdog;
  function button(b, text) {
    b.setAttribute('aria-label', text);
    b.title = text;
  }
  function draw() {
    button(pause, stopped ? t('Воспроизвести','Play') : t('Пауза','Pause'));
    pause.querySelector('path').setAttribute('d', stopped ? 'M6 4l13 8-13 8Z' : 'M8 5v14M16 5v14');
    q('.count16').textContent = String(index+1).padStart(2,'0')+' / '+String(list.length).padStart(2,'0');
    tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.media===format)));
  }
  const wantsPlay = () => !stopped && inView && !document.hidden && !watch?.open;
  function still() {
    if (!progress) {
      progress = line.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:5700, fill:'forwards'});
      progress.onfinish = () => { if (wantsPlay()) step(1); };
    }
    progress.play();
  }
  function unsupported() {
    if (!list[index].cues) return;
    failed = true;
    q('[data-media=video]').hidden = true;
    format = 'images';
    setup();
  }
  function sync() {
    draw();
    clearTimeout(watchdog);
    if (!wantsPlay()) {
      progress?.pause();
      video.pause();
      return;
    }
    if (!list[index].cues) { still(); return; }
    if (!video.hasAttribute('src')) video.src = source(list[index]);
    const current = ticket;
    video.muted = true;
    if (video.hidden) {
      video.setAttribute('aria-busy','true');
      video.hidden = false;
    }
    if (video.readyState < 2) watchdog = setTimeout(unsupported, 11000);
    video.play().catch(e => {
      if (current !== ticket || e.name === 'AbortError') return;
      if (e.name === 'NotAllowedError') {
        if (format === 'auto') { format='images'; setup(); }
        else { stopped = true; sync(); }
      } else unsupported();
    });
  }
  function switchTo(position) {
    ticket++;
    if (progress) {
      progress.onfinish = null;
      progress.cancel();
      progress = null;
    }
    unload(video);
    line.style.transform = 'scaleX(0)';
    index = (position + list.length) % list.length;
    const slide = list[index];
    modelLink.hidden = slide !== lift;
    box.classList.toggle('is-l1', slide === lift);
    label.textContent = slide.cues ? title(slide) : slide[ru?1:2];
    if (slide.cues) video.setAttribute('aria-label',title(slide));
    image.alt = label.textContent;
    const src = poster(slide);
    if (image.getAttribute('src') !== src) {
      image.classList.remove('is-loaded');
      image.src = src;
    }
    video.hidden = true;
    image.hidden = false;
    sync();
  }
  function step(delta) { switchTo(index + delta); }
  function setup() {
    mode = root.dataset.mode;
    tabs.hidden = mode !== 'showcase';
    list = mode === 'engineering' ? plans : mode === 'studio' ? evening :
      format === 'images' || failed ? photos :
      format === 'video' ? films :
      lite || motion.matches ? photos : mixed;
    for (const key of ['prev','next']) q('[data-do='+key+']').hidden = list.length === 1;
    controls.hidden = false;
    switchTo(0);
  }
  tabs.querySelectorAll('button').forEach(b => b.onclick = () => {
    format = b.dataset.media;
    try { localStorage.setItem(sessionKey,format); } catch {}
    stopped = format !== 'video' && (motion.matches || lite);
    setup();
  });
  q('[data-do=prev]').onclick = () => step(-1);
  q('[data-do=next]').onclick = () => step(1);
  pause.onclick = () => { stopped = !stopped; sync(); };
  video.addEventListener('playing', () => {
    if (!list[index].cues || video.hidden) return;
    clearTimeout(watchdog);
    video.removeAttribute('aria-busy');
    image.hidden = true;
  });
  video.addEventListener('timeupdate', () => {
    const film = list[index];
    if (!film.cues || !video.duration || video.hidden) return;
    label.textContent = film.name + ' · ' + caption(film,video.currentTime);
    line.style.transform = 'scaleX('+video.currentTime/video.duration+')';
  });
  video.addEventListener('ended', () => { if (list[index].cues && video.ended) step(1); });
  video.addEventListener('error', () => { if (video.hasAttribute('src')) unsupported(); });
  if (document.fullscreenEnabled && box.requestFullscreen) {
    expand.hidden = false;
    expand.onclick = async () => {
      try { if (document.fullscreenElement === box) await document.exitFullscreen(); else await box.requestFullscreen(); }
      catch { expand.hidden = true; }
    };
    document.addEventListener('fullscreenchange', () => {
      button(expand,document.fullscreenElement===box ? t('Свернуть','Exit full screen') : t('На весь экран','Full screen'));
    });
  }
  modelLink.addEventListener('click', async event => {
    if (document.fullscreenElement !== box) return;
    event.preventDefault();
    await document.exitFullscreen().catch(() => {});
    location.hash = 'lift-l1';
    document.getElementById('lift-l1')?.scrollIntoView();
  });
  function changeMode() {
    if (root.dataset.mode === mode) return;
    stopped = motion.matches || lite || root.dataset.mode === 'engineering';
    setup();
  }
  new MutationObserver(changeMode).observe(root,{attributes:true,attributeFilter:['data-mode']});
  changeMode();
  motion.addEventListener?.('change', () => { stopped = motion.matches || lite || mode === 'engineering'; setup(); });
  document.addEventListener('visibilitychange',sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); }).observe(box);
  } else { inView = true; sync(); }

  // Pair the site photographs with matching views from the church scene.
  const compare = document.getElementById('ilet-compare');
  if (compare) {
    const view = compare.querySelector('.ic-view');
    const slider = view.querySelector('input');
    const modes = compare.querySelectorAll('[data-ratio]');
    const groups = compare.querySelectorAll('[data-part]');
    const note = compare.querySelector('.ic-note');
    const choices = compare.querySelectorAll('[data-view]');
    const pairs = compare.querySelectorAll('[data-pair]');
    const links = compare.querySelectorAll('[data-view-film]');
    const viewer = compare.querySelector('.ic-viewer');
    const zoom = compare.querySelector('.ic-zoom');
    const expand = compare.querySelector('.ic-expand');
    const fallback = compare.querySelector('.ic-dialog');
    const prepared = new WeakSet();
    // x, y, magnification and initial split, as percentages of the photo.
    const crops = {10:[65.5,49.3,2.45,36],8:[50,36,1.61,31],9:[31,39,1.72,23.5]};
    let crop, aerial, inside;
    /* Image-plane registration. The photo is always fixed. Each pair of
       coordinates maps a survey landmark to its position in the sketch, in
       thousandths of the frame. Use a single horizon for all parts of a view. */
    const registration=[
      {x:[[0,0],[92,90],[309,304],[617,614],[693,686],[765,749],[827,818],[900,899],[1000,1000]],
       y:[[0,0],[95,94],[202,200],[474,499],[590,632],[650,692],[1000,1000]]},
      {x:[[0,0],[133,132],[233,231],[352,347],[484,472],[578,566],[749,742],[900,899],[1000,1000]],
       y:[[0,0],[126,125],[290,328],[515,559],[688,709],[750,767],[1000,1000]]}
    ];
    function registerPair(pair,map){
      const art=pair.querySelector('img');
      function project(){
        const w=art.naturalWidth,h=art.naturalHeight;
        if(!w||!h||!map)return;
        const c=document.createElement('canvas');
        c.width=w;c.height=h;
        const ctx=c.getContext('2d',{alpha:false,willReadFrequently:true});
        if(!ctx)return;
        ctx.drawImage(art,0,0);
        const input=ctx.getImageData(0,0,w,h).data, output=ctx.createImageData(w,h), pixels=output.data;
        const lerp=(a,b,t)=>a+(b-a)*t;
        const lookup=(n,points)=>Array.from({length:n},(_,i)=>{
          const v=i*1000/(n-1);
          let j=0;
          while(j+2<points.length&&v>points[j+1][0])j++;
          const [a,p]=points[j],[b,q]=points[j+1];
          const pos=lerp(p,q,(v-a)/(b-a))*(n-1)/1000;
          const start=Math.min(n-2,Math.floor(pos));
          return {offset:start,f:pos-start};
        });
        const xs=lookup(w,map.x),ys=lookup(h,map.y);
        let cursor=0;
        for(let y=0;y<h;y++){
          const row=ys[y].offset*w, dy=ys[y].f;
          for(let x=0;x<w;x++){
            const f=xs[x].f,p=(row+xs[x].offset)*4,q=p+w*4;
            for(let k=0;k<3;k++){
              pixels[cursor++]=lerp(lerp(input[p+k],input[p+4+k],f),lerp(input[q+k],input[q+4+k],f),dy);
            }
            pixels[cursor++]=255;
          }
        }
        ctx.putImageData(output,0,0);
        c.className='ic-registered';
        c.setAttribute('aria-hidden','true');
        art.after(c);
        art.style.opacity='0';
      }
      // Keep the original sketch visible if the browser blocks pixel access.
      const paint=()=>{try{project()}catch{/* restricted canvas */}};
      if(art.complete)paint();else art.addEventListener('load',paint,{once:true});
    }

    function split(value) {
      slider.value = value;
      const photo = slider.valueAsNumber, divided = photo > 0 && photo < 100;
      view.style.setProperty('--split', photo + '%');
      view.classList.toggle('ic-single', !divided);
      view.classList.toggle('ic-no-left', photo < 26);
      view.classList.toggle('ic-no-right', photo > (inside ? 71 : 62));
      const noun = inside ? t('эскиз','sketch') : t('проект','design');
      slider.setAttribute('aria-valuetext',t('Фото ','Photo ') + photo + '%, ' + noun + ' ' + (100-photo) + '%');
      modes.forEach(b => b.setAttribute('aria-pressed', b.dataset.ratio === '50' ? divided : Number(b.dataset.ratio) === photo));
    }
    function setZoom(on) {
      viewer.classList.toggle('ic-zoomed',on);
      const label = on ? t('Весь кадр','Full view') : (aerial ? t('Приблизить храм','Zoom in on church') : t('Приблизить','Zoom in'));
      zoom.setAttribute('aria-pressed',on);
      zoom.setAttribute('aria-label',label);
      zoom.title = label;
      zoom.querySelector('span').textContent = label;
    }
    function defaultSplit() {
      return aerial && !viewer.classList.contains('ic-zoomed') ? 53.5 : crop[3];
    }
    zoom.addEventListener('click', () => {
      const on = !viewer.classList.contains('ic-zoomed');
      const v = slider.valueAsNumber;
      const portrait = aerial && viewer.classList.contains('ic-large') && matchMedia('(orientation:portrait)').matches;
      const [x,,mag] = portrait ? [63.22,49.4,3.26667] : crop;
      const next = x + (v-x)*(on ? mag : 1/mag);
      const atDefault = v === defaultSplit();
      setZoom(on);
      if (v !== 0 && v !== 100) split(atDefault || next < 5 || next > 95 ? defaultSplit() : next);
    });
    function updateFullscreen(active) {
      const label = active ? t('Выйти из полноэкранного режима','Exit full screen') : t('На весь экран','Full screen');
      viewer.classList.toggle('ic-large',active);
      expand.setAttribute('aria-pressed',active);
      expand.setAttribute('aria-label',label);
      expand.title = label;
    }
    // iOS and embedded browsers may not allow fullscreen on arbitrary elements.
    function showOverlay() {
      if (fallback.open) return;
      fallback.append(viewer);
      fallback.showModal();
      updateFullscreen(true);
      expand.focus({preventScroll:true});
    }
    fallback.addEventListener('close', () => {
      fallback.before(viewer);
      updateFullscreen(false);
      expand.focus({preventScroll:true});
    });
    document.addEventListener('fullscreenchange', () => {
      if (!fallback.open) updateFullscreen(document.fullscreenElement === viewer);
    });
    expand.addEventListener('click', async () => {
      if (fallback.open) return fallback.close();
      if (document.fullscreenElement === viewer) return document.exitFullscreen();
      if (!document.fullscreenEnabled || !viewer.requestFullscreen) return showOverlay();
      try { await viewer.requestFullscreen(); } catch { showOverlay(); }
    });
    function selectView(id) {
      choices.forEach(b => b.setAttribute('aria-pressed', b.dataset.view === id));
      pairs.forEach(p => { p.hidden = p.dataset.pair !== id; });
      links.forEach(a => { a.hidden = a.dataset.viewFilm !== id; });
      const pair = compare.querySelector('.ic-pair:not([hidden])');
      const photo = pair.querySelector('.ic-original');
      viewer.style.setProperty('--ic-ratio', photo.getAttribute('width') / photo.getAttribute('height'));
      const name = compare.querySelector('[data-view][aria-pressed=true]').textContent;
      slider.setAttribute('aria-label',name + t(' · Доля фотографии',' · Photo percentage'));
      aerial = id === '10';
      crop = crops[id] || [50,50,1.65,50];
      viewer.style.setProperty('--ic-origin',crop[0] + '% ' + crop[1] + '%');
      viewer.style.setProperty('--ic-mag',crop[2]);
      viewer.classList.toggle('ic-air',aerial);
      setZoom(aerial);
      slider.step = aerial || inside ? '0.5' : '1';
      split(defaultSplit());
      if (inside && !prepared.has(pair)) {
        prepared.add(pair);
        registerPair(pair,registration[Number(id)-8]);
      }
    }
    function selectGroup(group) {
      compare.dataset.part = group;
      groups.forEach(b => b.setAttribute('aria-pressed', b.dataset.part === group));
      choices.forEach(b => { b.hidden = b.dataset.set !== group; });
      inside = group === 'inside';
      note.hidden = !inside;
      compare.querySelector('[data-ratio="0"]').textContent = inside ? t('Эскиз','Sketch') : t('Проект','Design');
      selectView(compare.querySelector('[data-view]:not([hidden])').dataset.view);
    }
    const anchors = {'#ilet-inside':'inside', '#ilet-details':'detail', '#ilet-compare':'facade'};
    groups.forEach(b => b.addEventListener('click', () => {
      selectGroup(b.dataset.part);
      const hash = Object.keys(anchors).find(h => anchors[h] === b.dataset.part);
      if (location.hash !== hash) history.replaceState(history.state,'',hash);
    }));
    window.addEventListener('hashchange', () => {
      if (Object.hasOwn(anchors,location.hash)) selectGroup(anchors[location.hash]);
    });
    slider.addEventListener('input', () => split(slider.value));
    modes.forEach(b => b.addEventListener('click', () => split(b.dataset.ratio === '50' ? defaultSplit() : b.dataset.ratio)));
    choices.forEach(b => b.addEventListener('click', () => selectView(b.dataset.view)));
    compare.querySelectorAll('.ic-toolbar,.ic-tools,.ic-choices,.ic-divider,input').forEach(el => { el.hidden=false; });
    selectGroup(anchors[location.hash] || 'facade');
  }

  if (watch) {
    const player = watch.querySelector('video');
    const cue = watch.querySelector('.cue16');
    let active;
    document.querySelectorAll('[data-clip], #lift-l1 [data-l1], #interior-tours [data-tour], #exteriors [data-exterior], #ilet-compare [data-film-start]').forEach(b => {
      const id = b.dataset.l1;
      const name = b.querySelector('b')?.textContent;
      const tour = b.dataset.tour;
      const matched = b.hasAttribute('data-film-start');
      const exterior = matched ? b.dataset.flight : b.dataset.exterior;
      const start = matched ? Number(b.dataset.filmStart) : 0;
      const film = exterior && exteriors[exterior] ? {
        key: 'architecture/' + exterior, exterior: true,
        name: matched ? document.getElementById('ilet-title').textContent + ' · ' +
          document.querySelector('#ilet [data-exterior="' + exterior + '"] b').textContent
          : b.closest('[role="group"]').querySelector('h3').textContent + ' · ' + name,
        cues: exteriors[exterior]
      } : tour && tours[tour] ? {
        key: 'tours/' + tour, tour: true,
        name: name + ' · ' + b.dataset.style, cues: tours[tour]
      } : id ? {
        key: 'l1/'+id, l1:true, name:t('Лифт Л-1 · ','L-1 lift · ')+name,
        cues: id === 'overview' ? lift.cues : id === 'call' ? [
          [0,'Вызов работает на всех трёх этажах','Call buttons work on all three floors'],
          [2.05,'Спуск со второго этажа','Descending from the second floor'],
          [3.95,'Табло над дверью','Landing indicator'],[6,'LCD в кабине','In-car display'],
          [8.52,'Открытие дверей на первом этаже','Doors opening on the first floor']
        ] : id === 'cabin' ? [
          [0,'Внутри кабины · 1,85 × 2,90 м','Inside the lift car · 1.85 × 2.90 m'],
          [3,'Пост управления','Car operating panel'],
          [4,'Выбран второй этаж','Second floor selected'],
          [6.5,'LCD-табло · Подъём на второй этаж','LCD display · Going up to the second floor'],
          [9.92,'Второй этаж · Отметка +6,350 м','Second floor · Elevation +6.350 m']
        ] : [[0,name,name]]
      } : films.find(f => f.key === b.dataset.clip);
      if (!film) return;
      if (film.key === sunset.key) b.href = source(film) + (start ? '#t=' + start : '');
      if (!matched) b.hidden = false;
      if (watch.showModal) b.setAttribute('aria-haspopup','dialog');
      b.addEventListener('click', event => {
        if ((id || tour || exterior) && (!watch.showModal || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)) return;
        event.preventDefault();
        if (!watch.showModal) { location.href = source(film); return; }
        active = film;
        watch.querySelector('#watch16-title').textContent = title(film);
        cue.textContent = caption(film,start);
        player.setAttribute('aria-label',title(film));
        player.muted = (!id && !tour && !exterior) || !!document.querySelector('.sound button[aria-pressed="true"]');
        const frame = matched && b.querySelector('img');
        player.poster = frame ? (frame.currentSrc || frame.src) : poster(film);
        player.src = source(film);
        if (start) player.currentTime = start;
        watch.showModal();
        sync();
        player.play().catch(() => {}); // Native controls remain usable if autoplay is blocked.
      });
    });
    player.addEventListener('timeupdate', () => {
      if (active && !player.error) cue.textContent = caption(active,player.currentTime);
    });
    player.addEventListener('error', () => {
      if (active) cue.textContent = t('Не удалось загрузить видео.','Could not load the video.');
    });
    watch.querySelector('[data-close]').addEventListener('click', () => watch.close());
    watch.addEventListener('click', e => {
      if (e.target !== watch) return;
      const r = watch.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) watch.close();
    });
    watch.addEventListener('close', () => {
      active = null;
      player.removeAttribute('poster');
      unload(player);
      sync();
    });
  }
})();

;(() => {
  const panel = document.querySelector('#par-expert .px-drawing');
  if (!panel) return;
  const toggle = panel.querySelector('.px-toggle');
  const buttons = toggle.querySelectorAll('button[data-view]');
  buttons.forEach(button => button.addEventListener('click', () => {
    panel.dataset.view = button.dataset.view;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
  }));
  toggle.hidden = false;
})();
