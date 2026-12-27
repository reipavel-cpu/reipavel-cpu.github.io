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
  const films = [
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
  const mixed = photos.flatMap((photo,i) => films[i] ? [photo,films[i]] : [photo]);
  const watch = document.getElementById('watch16');
  const title = film => film.name + t(' · 3D-концепция',' · 3D concept');
  const poster = slide => '/assets/' + (slide.poster || slide.key || slide[0]) + '.webp';
  const source = film => '/assets/' + film.key + '.mp4';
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

  if (watch) {
    const player = watch.querySelector('video');
    const cue = watch.querySelector('.cue16');
    let active;
    document.querySelectorAll('[data-clip]').forEach(b => {
      const film = films.find(f => f.key === b.dataset.clip);
      if (!film) return;
      b.hidden = false;
      b.addEventListener('click', () => {
        if (!watch.showModal) { location.href = source(film); return; }
        active = film;
        watch.querySelector('#watch16-title').textContent = title(film);
        cue.textContent = caption(film,0);
        player.setAttribute('aria-label',title(film));
        player.poster = poster(film);
        player.src = source(film);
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
