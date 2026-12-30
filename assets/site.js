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
;(() => {
  const lang = document.querySelector('.nav .lang');
  if (!lang || document.querySelector('.nav .sound')) return;
  const en = document.documentElement.lang.startsWith('en');
  const box = document.createElement('span');
  box.className = 'sound';
  box.innerHTML = '<button type="button"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path/></svg></button>';
  const button = box.querySelector('button');
  const waves = button.querySelector('path:last-child');
  // The Hypnotic channel URL used by the station button at www.radiorecord.fm.
  const stream = 'https://hls-01-radiorecord.hostingradio.ru/record-hypno/playlist.m3u8';
  const playerUrl = new URL('vendor/hls.light-1.7.5.min.js', document.currentScript.src);
  let library;
  let active = null;
  let timer;
  function loadPlayer() {
    if (!library) library = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = playerUrl.href;
      script.onload = () => resolve(window.Hls);
      script.onerror = () => {
        script.remove();
        library = null;
        reject(new Error('HLS loader unavailable'));
      };
      document.head.append(script);
    });
    return library;
  }
  function show(state) {
    const busy = state === 'loading';
    const on = state === 'playing';
    const failed = state === 'error';
    const label = failed
      ? (en ? 'Radio unavailable. Retry' : 'Эфир недоступен. Повторить')
      : (en ? 'Background music' : 'Фоновая музыка');
    button.setAttribute('aria-label', label + ' · Radio Record Hypnotic');
    button.setAttribute('aria-pressed', String(on || busy));
    button.setAttribute('aria-busy', String(busy));
    waves.setAttribute('d', on ? 'M16 9q3 3 0 6M19 6q6 6 0 12'
      : busy ? 'M16 9q3 3 0 6' : failed ? 'M18 7v6m0 4h.01' : 'M16 10l5 5m0-5-5 5');
  }
  function stop(state = 'off') {
    const session = active;
    active = null;
    clearTimeout(timer);
    if (session) {
      const { audio, player } = session;
      // Pausing alone may keep an infinite stream downloading.
      if (player) player.destroy();
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    show(state);
  }
  async function play() {
    const audio = new Audio();
    const session = active = { audio, player: null };
    audio.preload = 'none';
    audio.volume = 0.30;
    let intro = false;
    function fail() {
      if (active === session) stop('error');
    }
    function loading() {
      if (active !== session) return;
      clearTimeout(timer);
      timer = setTimeout(fail, 30000);
      show('loading');
    }
    audio.onplaying = () => {
      if (active !== session || intro) return;
      clearTimeout(timer);
      show('playing');
    };
    audio.onwaiting = loading;
    audio.onerror = audio.onended = fail;
    audio.onpause = () => {
      if (active === session && !audio.error && !audio.ended) stop();
    };
    loading();
    try {
      const native = audio.canPlayType('application/vnd.apple.mpegurl');
      let Hls;
      if (window.MediaSource || window.ManagedMediaSource) {
        try { Hls = await loadPlayer(); }
        catch (e) { if (!native) throw e; }
      }
      if (active !== session) return;
      if (Hls && Hls.isSupported()) {
        const player = session.player = new Hls({ enableWorker: false, backBufferLength: 15 });
        const events = Hls.Events;
        player.on(events.ERROR, (_, data) => { if (data.fatal) fail(); });
        // HostingRadio sometimes serves a separate opening block (aNNN_…)
        // before the live programme (l0_…). Only gate the initial playback.
        const segment = frag => (frag.relurl || '').split('?')[0].split('/').pop();
        player.once(events.FRAG_LOADING, (_, { frag }) => {
          if (active !== session || !/^a\d+_/.test(segment(frag))) return;
          audio.muted = intro = true;
          loading();
        });
        player.on(events.FRAG_BUFFERED, (_, { frag }) => {
          if (active !== session || !intro || !/^l0_/.test(segment(frag))) return;
          if (audio.currentTime < frag.start) audio.currentTime = frag.start + 0.05;
        });
        player.on(events.FRAG_CHANGED, (_, { frag }) => {
          if (active !== session || !intro || !/^l0_/.test(segment(frag))) return;
          audio.muted = intro = false;
          if (!audio.paused && audio.readyState >= 3) audio.onplaying();
        });
        audio.disableRemotePlayback = true;
        player.attachMedia(audio);
        player.loadSource(stream);
      } else if (native) {
        audio.src = stream;
      } else {
        return fail();
      }
      await audio.play();
    } catch { fail(); }
  }
  button.addEventListener('click', () => {
    if (active) return stop();
    play();
  });
  function avoidOverlap(event) {
    const v = event.target;
    if (active && v instanceof HTMLVideoElement && !v.paused && !v.muted && v.volume > 0) stop();
  }
  document.addEventListener('playing', avoidOverlap, true);
  document.addEventListener('volumechange', avoidOverlap, true);
  window.addEventListener('pagehide', () => stop());
  show('off');
  lang.after(box);
})();
