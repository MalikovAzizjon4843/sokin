/* Sokin — app logic. All data lives in this browser (localStorage + IndexedDB). */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SC = window.SokinScenes, AU = window.SokinAudio, MU = window.SokinMusic, I = window.SokinI18n, LIB = window.SokinLib, SP = window.SokinSpotify;
  const SND = Object.fromEntries(LIB.sounds.map((x) => [x.id, x]));
  const VID = Object.fromEntries(LIB.videos.map((x) => [x.id, x]));
  const t = I.t;
  const KEY = 'sokin:v1';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const uid = () => Math.random().toString(36).slice(2, 10);
  const pad = (n) => String(n).padStart(2, '0');
  const dkey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const ACCENTS = ['#ffb38a', '#7fe0c2', '#8ccaff', '#c9b0ff', '#ff9ab3', '#ffe08a', '#eeeeee'];
  const SAFE_EMBED = /^https:\/\/(open\.spotify\.com\/embed\/|www\.youtube\.com\/embed\/|music\.yandex\.[a-z.]+\/iframe)/;
  const MIXES = [
    { 'light-rain': 60, thunder: 35, 'rain-on-window': 35 }, { waves: 65, wind: 25, birds: 20 }, { campfire: 70, crickets: 30, 'wind-in-trees': 20 },
    { birds: 50, river: 45, 'wind-in-trees': 25 }, { brown: 55 }, { cafe: 55, 'light-rain': 30 }, { library: 50, keyboard: 25, clock: 15 }
  ];
  const MPRE = [
    { name: 'Lofi Girl — lofi hip hop radio', url: 'https://www.youtube.com/watch?v=jfKfPfyJRdk' },
    { name: 'Lofi Girl — synthwave radio', url: 'https://www.youtube.com/watch?v=4xDzrJKXOOY' },
    { name: 'Lofi Beats', url: 'https://open.spotify.com/playlist/37i9dQZF1DWWQRwui0ExPn' },
    { name: 'Deep Focus', url: 'https://open.spotify.com/playlist/37i9dQZF1DWZeKCadgRdKQ' },
    { name: 'Peaceful Piano', url: 'https://open.spotify.com/playlist/37i9dQZF1DX4sWSpwq3LiO' }
  ];
  const DEFVID = 'YNuP7Fu7DXk';
  const ytUrl = (id) => 'https://www.youtube.com/watch?v=' + id;
  const ytIdOf = (u) => { const r = MU.parse(u); return r && !r.err && r.provider === 'youtube' ? r.ytId : null; };

  const DEF = {
    lang: '', name: '', h24: true, accent: ACCENTS[0],
    dur: { focus: 25, short: 5, long: 15 }, longEvery: 4, autoBreak: true, autoFocus: false,
    bell: 'bell', bellVol: 70, notify: false, goal: 4,
    dim: 22, blur: 0, anim: !reduce, showQuote: true, autoHide: true,
    bg: { type: 'yt', id: 'rain', yt: ytUrl(DEFVID), lib: DEFVID, url: '', file: '' },
    snd: { master: 80, space: 0, vols: Object.fromEntries(LIB.sounds.map((x) => [x.id, x.file ? 50 : 40])), on: [] },
    music: { cur: null, saved: [], min: false },
    tasks: [], active: null, est: 1,
    notes: '',
    log: [], done: [], favs: [], updatedAt: 0,
    timer: { mode: 'focus', left: 1500, endAt: null, running: false, count: 0 },
    qi: -1, qd: ''
  };

  // ---------- storage ----------
  const clone = (o) => JSON.parse(JSON.stringify(o));
  function merge(base, src) {
    if (!src || typeof src !== 'object') return base;
    for (const k of Object.keys(base)) {
      if (!(k in src)) continue;
      const b = base[k], v = src[k];
      if (b && typeof b === 'object' && !Array.isArray(b) && v && typeof v === 'object' && !Array.isArray(v)) base[k] = merge(b, v);
      else if (Array.isArray(b) ? Array.isArray(v) : (b === null || v === null || typeof v === typeof b)) base[k] = v;
    }
    return base;
  }
  function load() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (raw && raw.snd) { // v1 used synthesised sounds with other ids
      const mv = (id) => LIB.legacy[id] || id;
      if (Array.isArray(raw.snd.on)) raw.snd.on = [...new Set(raw.snd.on.map(mv))].filter((id) => SND[id]);
      if (raw.snd.vols && typeof raw.snd.vols === 'object') { const v = {}; for (const [k, x] of Object.entries(raw.snd.vols)) if (SND[mv(k)]) v[mv(k)] = x; raw.snd.vols = v; }
    }
    const s = merge(clone(DEF), raw);
    s.lang = I.set(s.lang || I.detect());
    if (!raw) {
      const now = Date.now();
      s.tasks = [1, 2, 3].map((i) => ({ id: uid(), text: t('seed.' + i), est: i === 2 ? 1 : 2, spent: 0, done: false, at: now + i }));
      s.active = s.tasks[0].id;
    }
    return s;
  }
  const S = load();
  const T = S.timer;
  let svT;
  const saveNow = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  let me = null, applying = false, pushT = null;
  const save = () => { clearTimeout(svT); svT = setTimeout(saveNow, 250); if (me && !applying) { clearTimeout(pushT); pushT = setTimeout(pushNow, 1500); } };
  addEventListener('pagehide', saveNow);

  function idb() { return new Promise((res, rej) => { const r = indexedDB.open('sokin', 1); r.onupgradeneeded = () => r.result.createObjectStore('files'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
  async function idbPut(k, v) { const db = await idb(); return new Promise((res, rej) => { const tx = db.transaction('files', 'readwrite'); tx.objectStore('files').put(v, k); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); }
  async function idbGet(k) { const db = await idb(); return new Promise((res, rej) => { const r = db.transaction('files').objectStore('files').get(k); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }

  // ---------- formatting ----------
  const fmt = (s) => { s = Math.max(0, Math.round(s)); return pad(Math.floor(s / 60)) + ':' + pad(s % 60); };
  const fmtMin = (m) => { m = Math.round(m); const h = Math.floor(m / 60), r = m % 60; return h ? (r ? `${h} ${t('u.h')} ${r} ${t('u.m')}` : `${h} ${t('u.h')}`) : `${r} ${t('u.m')}`; };
  const fmtCard = (m) => (m >= 600 ? `${Math.floor(m / 60)} ${t('u.h')}` : fmtMin(m));
  const fmtShort = (m) => { m = Math.round(m); return m >= 60 ? (Math.round(m / 6) / 10) + t('u.hs') : m + t('u.ms'); };
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const locale = () => (I.lang === 'ru' ? 'ru-RU' : 'en-US');
  function fmtDate(d) {
    if (I.lang === 'uz') { const wd = I.raw('wd'), mo = I.raw('mo'); return `${wd[d.getDay()]}, ${d.getDate()}-${mo[d.getMonth()]}`; }
    return cap(new Intl.DateTimeFormat(locale(), { weekday: 'long', day: 'numeric', month: 'long' }).format(d));
  }
  function fmtDay(d) {
    if (I.lang === 'uz') return `${d.getDate()}-${I.raw('mo')[d.getMonth()]}`;
    return new Intl.DateTimeFormat(locale(), I.lang === 'ru' ? { day: 'numeric', month: 'long' } : { month: 'short', day: 'numeric' }).format(d);
  }
  const noKbd = (s) => s.replace(/\s*\(.+\)$/, '');
  const durOf = (m) => Math.round(S.dur[m] * 60);
  const setP = (r) => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%');
  const byDay = () => { const o = {}; for (const l of S.log) o[l.d] = (o[l.d] || 0) + l.m; return o; };
  const provName = (p) => t('prov.' + p);
  const musicLabel = (r) => `${provName(r.provider)} · ${t('kind.' + r.kind)}`;

  let toastT;
  const toastEl = $('#toast');
  function toast(msg, act, fn) {
    toastEl.replaceChildren();
    const s = document.createElement('span'); s.textContent = msg; toastEl.append(s);
    if (act) { const b = document.createElement('button'); b.className = 'tbtn'; b.type = 'button'; b.textContent = act; b.onclick = () => { fn(); toastEl.classList.remove('show'); }; toastEl.append(b); }
    toastEl.style.pointerEvents = act ? 'auto' : 'none';
    toastEl.classList.add('show'); clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('show'), act ? 5000 : 2600);
  }
  function confirmBox(title, text, yes) {
    return new Promise((res) => {
      const m = $('#modal'); $('#mTitle').textContent = title; $('#mText').textContent = text; $('#mYes').textContent = yes || t('yes');
      m.hidden = false; $('#mYes').focus();
      const done = (v) => { m.hidden = true; $('#mYes').onclick = $('#mNo').onclick = m.onclick = null; res(v); };
      $('#mYes').onclick = () => done(true); $('#mNo').onclick = () => done(false);
      m.onclick = (e) => { if (e.target === m) done(false); };
    });
  }

  // ---------- language ----------
  function applyStatic() {
    document.documentElement.lang = I.lang;
    $$('[data-i]').forEach((e) => { e.textContent = t(e.dataset.i); });
    $$('[data-it]').forEach((e) => { const s = noKbd(t(e.dataset.it)), k = e.dataset.kbd; e.title = k ? `${s} (${k})` : t(e.dataset.it); e.setAttribute('aria-label', s); });
    $$('[data-ia]').forEach((e) => e.setAttribute('aria-label', t(e.dataset.ia)));
    $('#langCode').textContent = I.LANGS.find((l) => l.id === I.lang).short;
  }
  function setLang(l, announce) {
    S.lang = I.set(l); save();
    applyStatic(); renderClock(); renderTimer(); renderDay(); renderCurTask(); pickQuote(); mountPlayer(); renderPanel();
    if (cur) $('#dTitle').textContent = t('panel.' + cur);
    if (announce) toast(t('t.lang'));
  }
  function cycleLang() { const ids = I.LANGS.map((l) => l.id); setLang(ids[(ids.indexOf(I.lang) + 1) % ids.length], true); }

  // ---------- look ----------
  function applyLook() {
    const r = document.documentElement.style;
    r.setProperty('--acc', S.accent);
    r.setProperty('--dim', String(S.dim / 100));
    r.setProperty('--blur', S.blur + 'px');
    $('#quote').hidden = !S.showQuote;
  }

  // ---------- background ----------
  const cv = $('#scene'), bgImg = $('#bgImg'), bgVid = $('#bgVid'), bgYt = $('#bgYt');
  let objUrl = null;
  function showBg(el) { for (const x of [cv, bgImg, bgVid, bgYt]) x.hidden = x !== el; }
  // YouTube background through the IFrame API, so we can loop, mute/unmute and catch "embedding disabled" errors.
  let ytP = null, ytApi = null, ytCur = '';
  function ytReady() {
    if (ytApi) return ytApi;
    ytApi = new Promise((res, rej) => {
      if (window.YT && window.YT.Player) return res(window.YT);
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { if (prev) prev(); res(window.YT); };
      const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; sc.async = true;
      sc.onerror = () => { ytApi = null; rej(new Error('yt')); };
      document.head.append(sc);
    });
    return ytApi;
  }
  function ytVol(gesture) {
    if (!ytP || !ytP.setVolume) return;
    const v = S.snd.space;
    try {
      if (v > 0 && (gesture || (navigator.userActivation && navigator.userActivation.hasBeenActive))) { ytP.setVolume(v); ytP.unMute(); }
      else ytP.mute();
    } catch (e) {}
  }
  function ytStop() { ytCur = ''; if (ytP) { try { ytP.destroy(); } catch (e) {} ytP = null; } bgYt.replaceChildren(); bgYt.classList.remove('on'); }
  function ytFail() { ytStop(); S.bg = { ...S.bg, type: 'scene' }; save(); applyBg(); toast(t('t.bgFail')); if (cur === 'scenes') renderPanel(); }
  async function mountYt(id) {
    if (ytCur === id && ytP) return;
    ytStop(); ytCur = id;
    bgYt.style.backgroundImage = `url("https://i.ytimg.com/vi/${id}/hqdefault.jpg")`;
    let YT; try { YT = await ytReady(); } catch (e) { if (ytCur === id) ytFail(); return; }
    if (ytCur !== id) return;
    const host = document.createElement('div'); bgYt.replaceChildren(host);
    ytP = new YT.Player(host, {
      videoId: id, width: '100%', height: '100%',
      playerVars: { autoplay: 1, mute: 1, controls: 0, loop: 1, playlist: id, playsinline: 1, rel: 0, iv_load_policy: 3, disablekb: 1, fs: 0, cc_load_policy: 0, origin: location.origin },
      events: {
        onReady: (e) => { if (ytCur !== id) return; const f = e.target.getIframe && e.target.getIframe(); if (f) { f.tabIndex = -1; f.title = 'YouTube'; } e.target.mute(); e.target.playVideo(); ytVol(); },
        onStateChange: (e) => { if (ytCur !== id) return; if (e.data === 1 && !bgYt.classList.contains('on')) setTimeout(() => { if (ytCur === id) bgYt.classList.add('on'); }, 2600); if (e.data === 0) e.target.playVideo(); },
        onError: () => { if (ytCur === id) ytFail(); }
      }
    });
  }
  async function applyBg() {
    const b = S.bg;
    if (b.type !== 'yt') ytStop();
    if (b.type !== 'file') { bgVid.pause(); bgVid.removeAttribute('src'); bgVid.load(); }
    if (b.type === 'scene') { showBg(cv); SC.set(b.id); SC.animate(S.anim); return; }
    SC.stop();
    if (b.type === 'yt') {
      const id = ytIdOf(b.yt);
      if (!id) { b.type = 'scene'; return applyBg(); }
      showBg(bgYt); mountYt(id);
      return;
    }
    if (b.type === 'url') { showBg(bgImg); bgImg.onerror = () => toast(t('t.imgFail')); bgImg.src = b.url; return; }
    if (b.type === 'file') {
      try {
        const blob = await idbGet('bg'); if (!blob) throw new Error('none');
        if (objUrl) URL.revokeObjectURL(objUrl);
        objUrl = URL.createObjectURL(blob);
        if (blob.type.startsWith('video')) { showBg(bgVid); bgVid.src = objUrl; bgVid.play().catch(() => {}); }
        else { showBg(bgImg); bgImg.onerror = null; bgImg.src = objUrl; }
      } catch (e) { b.type = 'scene'; applyBg(); }
    }
  }

  // ---------- clock / greeting / quote ----------
  let lastDay = dkey(), lastMin = -1;
  function renderClock() {
    const d = new Date(), h = d.getHours(), mm = pad(d.getMinutes()), c = $('#clock');
    lastMin = Math.floor(d.getTime() / 60000);
    if (S.h24) c.textContent = `${pad(h)}:${mm}`;
    else { c.textContent = `${h % 12 || 12}:${mm}`; const sm = document.createElement('small'); sm.textContent = h < 12 ? 'AM' : 'PM'; c.append(sm); }
    $('#date').textContent = fmtDate(d);
    const g = t(h < 5 ? 'greet.night' : h < 11 ? 'greet.morning' : h < 17 ? 'greet.day' : h < 22 ? 'greet.evening' : 'greet.night');
    $('#greet').textContent = S.name ? t('greet.name', { g, n: S.name }) : t('greet.addName', { g });
    if (dkey(d) !== lastDay) { lastDay = dkey(d); renderDay(); pickQuote(); }
  }
  function pickQuote(next) {
    const list = I.raw('q.list'), authors = I.raw('q.authors'), today = dkey();
    if (next) S.qi = (S.qi + 1) % list.length;
    else if (S.qd !== today || S.qi < 0) { const d = new Date(); S.qi = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5) % list.length; }
    S.qd = today; save();
    const [text, ai] = list[S.qi % list.length];
    $('#qText').textContent = text; $('#qBy').textContent = authors[ai];
  }

  // ---------- timer ----------
  let endTO;
  function leftNow() { return T.running ? Math.max(0, (T.endAt - Date.now()) / 1000) : T.left; }
  function armEnd() { clearTimeout(endTO); if (T.running) endTO = setTimeout(tick, Math.max(0, T.endAt - Date.now()) + 30); }
  function logFocus(sec, full) {
    const m = Math.round(sec / 6) / 10;
    if (!full && m < 1) return;
    S.log.push({ d: dkey(), m, at: Date.now(), full: !!full, task: S.active || null });
  }
  function partialLog() { if (T.mode === 'focus') { const e = durOf('focus') - leftNow(); if (e >= 60) logFocus(e, false); } }
  function setMode(m, quiet) {
    if (!quiet) partialLog();
    T.mode = m; T.running = false; T.endAt = null; T.left = durOf(m);
    armEnd(); save(); renderTimer(); renderDay(); poke();
  }
  function start() {
    AU.unlock();
    if (T.running) return;
    if (T.left <= 0) T.left = durOf(T.mode);
    T.endAt = Date.now() + T.left * 1000; T.running = true;
    armEnd(); save(); renderTimer(); poke();
  }
  function pause() {
    if (!T.running) return;
    T.left = Math.ceil(leftNow()); T.running = false; T.endAt = null;
    armEnd(); save(); renderTimer(); poke();
  }
  const toggle = () => (T.running ? pause() : start());
  function reset() { if (T.left === durOf(T.mode) && !T.running) return; setMode(T.mode); toast(t('t.reset')); }
  function skip() {
    if (T.mode === 'focus') { partialLog(); setMode((T.count + 1) % S.longEvery === 0 ? 'long' : 'short', true); }
    else setMode('focus', true);
  }
  function complete() {
    const wasFocus = T.mode === 'focus';
    AU.chime(S.bell, S.bellVol);
    if (wasFocus) {
      logFocus(durOf('focus'), true); T.count++;
      const tk = S.tasks.find((x) => x.id === S.active); if (tk) tk.spent = (tk.spent || 0) + 1;
      notify(t('notif.focusT'), t('notif.focusB'));
      setMode(T.count % S.longEvery === 0 ? 'long' : 'short', true);
      toast(t('t.sessionDone'));
      if (S.autoBreak) start();
    } else {
      notify(t('notif.breakT'), t('notif.breakB'));
      setMode('focus', true);
      toast(t('t.breakDone'));
      if (S.autoFocus) start();
    }
    renderCurTask(); if (cur === 'tasks' || cur === 'stats') renderPanel();
  }
  function notify(title, body) {
    if (!S.notify || !('Notification' in window) || Notification.permission !== 'granted' || !document.hidden) return;
    try { new Notification(title, { body, icon: 'icons/icon-192.png', silent: true }); } catch (e) {}
  }
  function renderTimer() {
    const l = leftNow(), full = durOf(T.mode);
    $('#timer').textContent = fmt(Math.ceil(l));
    $('#progFill').style.width = (Math.min(1, 1 - l / full) * 100).toFixed(2) + '%';
    $$('.modes button').forEach((b) => { const on = b.dataset.mode === T.mode; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    const st = $('#tStart');
    st.querySelector('use').setAttribute('href', T.running ? '#i-pause' : '#i-play');
    st.querySelector('span').textContent = t(T.running ? 'timer.pause' : (l < full - 0.5 ? 'timer.resume' : 'timer.start'));
    document.body.classList.toggle('running', T.running);
    document.title = T.running || l < full - 0.5 ? `${fmt(Math.ceil(l))} · ${t('mode.' + T.mode)} — Sokin` : t('app.title');
  }
  function renderDay() {
    const today = byDay()[dkey()] || 0, goal = S.goal * 60;
    const n = S.log.filter((l) => l.full && l.d === dkey()).length;
    $('#dayTxt').textContent = t('day.text', { m: fmtMin(today), g: S.goal });
    $('#seanTxt').textContent = t('n.sessions', { n });
    $('#dayFill').style.width = Math.min(100, today / goal * 100) + '%';
  }
  function renderCurTask() {
    const tk = S.tasks.find((x) => x.id === S.active && !x.done);
    if (!tk) S.active = null;
    $('#curTask').classList.toggle('has', !!tk);
    $('#curTaskTxt').textContent = tk ? t('cur.now', { t: tk.text }) : t('cur.none');
  }
  function tick() {
    if (T.running && Date.now() >= T.endAt) complete();
    renderTimer();
    if (Math.floor(Date.now() / 60000) !== lastMin) renderClock();
  }

  // ---------- idle / zen / fullscreen ----------
  let idleT;
  function poke() {
    document.body.classList.remove('idle'); clearTimeout(idleT);
    if (S.autoHide && T.running && !cur) idleT = setTimeout(() => document.body.classList.add('idle'), 6000);
  }
  function zen(on) {
    const v = on == null ? !document.body.classList.contains('zen') : on;
    document.body.classList.toggle('zen', v); if (v) closePanel();
  }
  function fullscreen() {
    const d = document, el = d.documentElement;
    try {
      if (d.fullscreenElement) d.exitFullscreen();
      else if (el.requestFullscreen) el.requestFullscreen().catch(() => toast(t('t.fsDenied')));
      else toast(t('t.fsDenied'));
    } catch (e) { toast(t('t.fsDenied')); }
  }

  // ---------- drawer ----------
  let cur = null;
  const drawer = $('#drawer'), dBody = $('#dBody');
  const PANELS = { account: panelAccount, tasks: panelTasks, sounds: panelSounds, music: panelMusic, scenes: panelScenes, stats: panelStats, notes: panelNotes, settings: panelSettings };
  function openPanel(p) {
    if (cur === p) return closePanel();
    cur = p; $('#dTitle').textContent = t('panel.' + p);
    renderPanel(); dBody.scrollTop = 0;
    drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false'); document.body.classList.add('dopen');
    $$('.dock button').forEach((b) => { const on = b.dataset.panel === p; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $('#btnSettings').classList.toggle('on', p === 'settings'); $('#btnAcct').classList.toggle('on', p === 'account');
    poke();
  }
  function closePanel() {
    if (!cur) return;
    const ae = document.activeElement; if (ae && ae.closest && ae.closest('.dock,.drawer')) ae.blur();
    cur = null; drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); document.body.classList.remove('dopen'); $('#btnSettings').classList.remove('on'); $('#btnAcct').classList.remove('on');
    $$('.dock button').forEach((b) => { b.classList.remove('on'); b.setAttribute('aria-pressed', false); }); poke();
  }
  function renderPanel() { if (cur) { const y = dBody.scrollTop; dBody.innerHTML = ''; PANELS[cur](dBody); dBody.scrollTop = y; } }

  // tasks
  function panelTasks(el) {
    el.innerHTML = `
      <div class="sec">
        <form class="addtask" id="addForm"><input class="inp" id="taskIn" placeholder="${esc(t('tasks.new'))}" maxlength="200" autocomplete="off" aria-label="${esc(t('tasks.new'))}"><button class="btn" type="submit" aria-label="${esc(t('tasks.add'))}"><svg><use href="#i-plus"/></svg></button></form>
        <div class="est">${esc(t('tasks.est'))}<button class="ib sm" type="button" data-est="-1" aria-label="${esc(t('tasks.dec'))}"><svg><use href="#i-minus"/></svg></button><b id="estV">${S.est}</b><button class="ib sm" type="button" data-est="1" aria-label="${esc(t('tasks.inc'))}"><svg><use href="#i-plus"/></svg></button></div>
      </div>
      <ul class="tlist" id="tlist"></ul>
      <div class="row sp" style="margin-top:14px"><span class="hint" id="tcount" style="margin:0"></span><button class="btn ghost" type="button" id="clearDone">${esc(t('tasks.clear'))}</button></div>
      <p class="hint">${t('tasks.hintHtml')}</p>`;
    drawTasks();
    $('#addForm', el).onsubmit = (e) => {
      e.preventDefault(); const i = $('#taskIn'), v = i.value.trim(); if (!v) return;
      const tk = { id: uid(), text: v, est: S.est, spent: 0, done: false, at: Date.now() };
      S.tasks.push(tk); if (!S.active) S.active = tk.id;
      i.value = ''; save(); drawTasks(); renderCurTask();
    };
    $$('[data-est]', el).forEach((b) => b.onclick = () => { S.est = Math.max(1, Math.min(12, S.est + +b.dataset.est)); $('#estV').textContent = S.est; save(); });
    $('#clearDone', el).onclick = () => {
      const kept = S.tasks.filter((x) => !x.done), gone = S.tasks.length - kept.length; if (!gone) return toast(t('t.noDone'));
      const old = S.tasks; S.tasks = kept; save(); drawTasks();
      toast(t('t.cleared', { n: gone }), t('undo'), () => { S.tasks = old; save(); drawTasks(); });
    };
    const list = $('#tlist', el);
    list.onclick = (e) => {
      const li = e.target.closest('.task'), a = e.target.closest('[data-a]'); if (!li || !a) return;
      const tk = S.tasks.find((x) => x.id === li.dataset.id); if (!tk) return;
      const act = a.dataset.a;
      if (act === 'check') {
        tk.done = !tk.done; tk.doneAt = tk.done ? Date.now() : null;
        if (tk.done) { S.done.push({ id: tk.id, d: dkey(), at: Date.now() }); if (S.active === tk.id) S.active = (S.tasks.find((x) => !x.done) || {}).id || null; toast(t('t.taskDone')); }
        else S.done = S.done.filter((x) => x.id !== tk.id);
      } else if (act === 'act') { S.active = S.active === tk.id ? null : tk.id; if (tk.done) { tk.done = false; S.done = S.done.filter((x) => x.id !== tk.id); } }
      else if (act === 'del') {
        const i = S.tasks.indexOf(tk); S.tasks.splice(i, 1); if (S.active === tk.id) S.active = null;
        toast(t('t.taskDeleted'), t('undo'), () => { S.tasks.splice(i, 0, tk); save(); drawTasks(); renderCurTask(); });
      }
      save(); drawTasks(); renderCurTask();
    };
    list.ondblclick = (e) => {
      const tx = e.target.closest('.ttext'); if (!tx) return;
      const li = tx.closest('.task'), tk = S.tasks.find((x) => x.id === li.dataset.id); if (!tk) return;
      const inp = document.createElement('input'); inp.className = 'tedit'; inp.value = tk.text; inp.maxLength = 200;
      tx.replaceWith(inp); inp.focus(); inp.select();
      let done = false;
      const fin = (ok) => { if (done) return; done = true; if (ok && inp.value.trim()) tk.text = inp.value.trim(); save(); drawTasks(); renderCurTask(); };
      inp.onkeydown = (k) => { if (k.key === 'Enter') fin(true); if (k.key === 'Escape') fin(false); };
      inp.onblur = () => fin(true);
    };
  }
  function drawTasks() {
    const list = $('#tlist'); if (!list) return;
    const open = S.tasks.filter((x) => !x.done), done = S.tasks.filter((x) => x.done).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0));
    list.innerHTML = open.concat(done).map((tk) => {
      const act = tk.id === S.active;
      return `<li class="task${tk.done ? ' done' : ''}${act ? ' act' : ''}" data-id="${esc(tk.id)}">
        <button class="tcheck" type="button" data-a="check" aria-label="${esc(t(tk.done ? 'tasks.uncheck' : 'tasks.check'))}"><svg><use href="#i-check"/></svg></button>
        <div><div class="ttext" title="${esc(t('tasks.editTip'))}">${esc(tk.text)}</div><span class="tmeta">${esc(t('tasks.meta', { s: tk.spent || 0, e: tk.est || 1 }))}${act ? ' · ' + esc(t('tasks.active')) : ''}</span></div>
        <div class="tact"><button class="ib sm" type="button" data-a="act" title="${esc(t('tasks.activate'))}" aria-label="${esc(t('tasks.activate'))}"><svg><use href="#i-target"/></svg></button><button class="ib sm" type="button" data-a="del" title="${esc(t('tasks.delete'))}" aria-label="${esc(t('tasks.delete'))}"><svg><use href="#i-trash"/></svg></button></div>
      </li>`;
    }).join('') || `<li class="empty">${esc(t('tasks.empty'))}</li>`;
    const c = $('#tcount'); if (c) c.textContent = t('tasks.count', { a: open.length, b: done.length });
  }

  // sounds
  function syncSoundDot() { $('#soundDot').classList.toggle('on', S.snd.on.length > 0); }
  function sndSet(id, on) {
    if (on) { if (!S.snd.on.includes(id)) S.snd.on.push(id); AU.on(id, S.snd.vols[id]); }
    else { S.snd.on = S.snd.on.filter((x) => x !== id); AU.off(id); }
    save(); syncSoundDot();
  }
  AU.setCatalog(LIB.sounds);
  AU.onState((id, st) => {
    const tile = dBody.querySelector(`.stile[data-id="${id}"]`);
    if (tile) tile.classList.toggle('ld', st === 'loading');
    if (st === 'error') { S.snd.on = S.snd.on.filter((x) => x !== id); save(); syncSoundDot(); if (tile) tile.classList.remove('on'); toast(t('t.sndFail')); }
  });
  const spaceRow = () => S.bg.type === 'yt' ? `<div class="row"><span class="lbl" style="flex:none;width:150px">${esc(t('snd.space'))}</span><input type="range" class="spaceVol" min="0" max="100" value="${S.snd.space}" aria-label="${esc(t('snd.space'))}"></div>` : '';
  function wireSpace(el) {
    $$('.spaceVol', el).forEach((r) => { setP(r); r.oninput = () => { S.snd.space = +r.value; setP(r); ytVol(true); save(); }; });
  }
  function panelSounds(el) {
    const tile = (x) => { const n = t('sound.' + x.id), on = S.snd.on.includes(x.id); return `
        <div class="stile${on ? ' on' : ''}" data-id="${x.id}">
          <button class="tog" type="button" aria-pressed="${on}"><svg><use href="#i-${x.icon}"/></svg><span>${esc(n)}</span></button>
          <input type="range" min="0" max="100" value="${S.snd.vols[x.id]}" aria-label="${esc(t('snd.vol', { n }))}">
        </div>`; };
    el.innerHTML = `
      <div class="sec"><div class="row"><span class="lbl" style="flex:none;width:150px">${esc(t('snd.master'))}</span><input type="range" id="masterVol" min="0" max="100" value="${S.snd.master}" aria-label="${esc(t('snd.master'))}"></div>${spaceRow()}</div>
      <div class="sec"><h3>${esc(t('snd.mixes'))}</h3><div class="chips">${MIXES.map((m, i) => `<button type="button" class="chip" data-mix="${i}">${esc(t('mix.' + i))}</button>`).join('')}<button type="button" class="chip" data-mix="off">${esc(t('snd.allOff'))}</button></div></div>
      ${LIB.soundCats.map((c) => `<div class="sec"><h3>${esc(t('scat.' + c))}</h3><div class="sgrid">${LIB.sounds.filter((x) => x.cat === c).map(tile).join('')}</div>${c === 'focus' ? `<p class="hint" style="margin-top:8px">${esc(t('snd.binaural'))}</p>` : ''}</div>`).join('')}
      <p class="hint">${esc(t('snd.hint'))}</p>`;
    const mv = $('#masterVol', el); setP(mv);
    mv.oninput = () => { S.snd.master = +mv.value; AU.setMaster(S.snd.master); setP(mv); save(); };
    wireSpace(el);
    $$('.stile', el).forEach((tl) => {
      const id = tl.dataset.id, r = tl.querySelector('input'); setP(r);
      tl.querySelector('.tog').onclick = () => { const on = !S.snd.on.includes(id); sndSet(id, on); tl.classList.toggle('on', on); tl.querySelector('.tog').setAttribute('aria-pressed', on); };
      r.oninput = () => { S.snd.vols[id] = +r.value; setP(r); if (S.snd.on.includes(id)) AU.setVol(id, +r.value); else { sndSet(id, true); tl.classList.add('on'); } save(); };
    });
    $$('[data-mix]', el).forEach((b) => b.onclick = () => {
      AU.unlock(); const k = b.dataset.mix;
      for (const id of [...S.snd.on]) sndSet(id, false);
      if (k !== 'off') { for (const [id, v] of Object.entries(MIXES[+k])) { S.snd.vols[id] = v; sndSet(id, true); } toast(t('t.mixOn', { n: t('mix.' + k) })); }
      renderPanel();
    });
  }

  // music
  function mountPlayer() {
    const c = S.music.cur, p = $('#player'), body = $('#pBody');
    if (!c) { p.hidden = true; body.replaceChildren(); $('#musicDot').classList.remove('on'); return; }
    const r = MU.parse(c.url);
    if (!r || r.err || !SAFE_EMBED.test(r.src)) { S.music.cur = null; save(); return mountPlayer(); }
    const title = c.name || musicLabel(r);
    p.hidden = false; p.classList.toggle('min', !!S.music.min);
    $('#pDot').className = 'pdot c-' + r.provider;
    $('#pTitle').textContent = title;
    const old = body.querySelector('iframe');
    if (!old || old.dataset.src !== r.src) {
      const f = document.createElement('iframe');
      f.src = r.src; f.dataset.src = r.src; f.title = title;
      f.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      if (r.provider === 'youtube') { f.style.aspectRatio = '16 / 9'; f.style.height = 'auto'; } else f.style.height = r.height + 'px';
      body.replaceChildren(f);
    }
    $('#musicDot').classList.add('on');
  }
  function playUrl(url, name) {
    const r = MU.parse(url);
    if (!r || r.err) return t('err.' + (r ? r.err : 'notUrl'));
    S.music.cur = { url: url.trim(), name: name || '' }; S.music.min = false; save(); mountPlayer();
    return null;
  }
  function panelMusic(el) {
    const c = S.music.cur, cr = c ? MU.parse(c.url) : null;
    const row = (item, i, saved) => {
      const r = MU.parse(item.url), ok = r && !r.err, prov = ok ? r.provider : 'youtube';
      return `<li class="mi"><i class="c-${prov}"></i><button type="button" class="go" data-${saved ? 's' : 'p'}="${i}">${esc(item.name)}<small>${ok ? esc(musicLabel(r)) : ''}</small></button>${saved ? `<button class="ib sm" type="button" data-del="${i}" aria-label="${esc(t('tasks.delete'))}"><svg><use href="#i-trash"/></svg></button>` : `<button class="ib sm" type="button" data-p="${i}" aria-label="${esc(t('mus.play'))}"><svg><use href="#i-play"/></svg></button>`}</li>`;
    };
    el.innerHTML = `
      <div class="sec"><div class="prov"><span><i class="c-spotify"></i>${esc(provName('spotify'))}</span><span><i class="c-yandex"></i>${esc(provName('yandex'))}</span><span><i class="c-youtube"></i>${esc(provName('youtube'))}</span></div></div>
      <div class="sec"><h3>${esc(t('mus.link'))}</h3>
        <form class="addtask" id="musForm"><input class="inp" id="musIn" placeholder="${esc(t('mus.ph'))}" autocomplete="off" aria-label="${esc(t('mus.aria'))}"><button class="btn" type="submit"><svg><use href="#i-play"/></svg>${esc(t('mus.play'))}</button></form>
        <div class="err" id="musErr" role="alert"></div>
        <p class="hint" style="margin-top:2px">${t('mus.hintHtml')}</p>
      </div>
      ${musicAccounts()}
      ${c ? `<div class="sec"><h3>${esc(t('mus.now'))}</h3><form class="addtask" id="saveForm"><input class="inp" id="saveName" value="${esc(c.name || (cr && !cr.err ? musicLabel(cr) : ''))}" maxlength="60" aria-label="${esc(t('mus.name'))}"><button class="btn ghost" type="submit"><svg><use href="#i-bookmark"/></svg>${esc(t('mus.save'))}</button></form></div>` : ''}
      <div class="sec"><h3>${esc(t('mus.saved'))}</h3>${S.music.saved.length ? `<ul class="mlist">${S.music.saved.map((m, i) => row(m, i, true)).join('')}</ul>` : `<p class="hint" style="margin:0">${esc(t('mus.savedEmpty'))}</p>`}</div>
      <div class="sec"><h3>${esc(t('mus.presets'))}</h3><ul class="mlist">${MPRE.map((m, i) => row(m, i, false)).join('')}</ul></div>
      <p class="hint">${t('mus.footHtml')}</p>`;
    wireMusicAccounts(el);
    $('#musForm', el).onsubmit = (e) => { e.preventDefault(); const err = playUrl($('#musIn').value); $('#musErr').textContent = err || ''; if (!err) renderPanel(); };
    const sf = $('#saveForm', el);
    if (sf) sf.onsubmit = (e) => {
      e.preventDefault(); const name = $('#saveName').value.trim() || $('#pTitle').textContent;
      if (S.music.saved.some((m) => m.url === S.music.cur.url)) { toast(t('t.alreadySaved')); return; }
      S.music.saved.unshift({ name, url: S.music.cur.url }); S.music.cur.name = name; save(); mountPlayer(); renderPanel(); toast(t('t.saved'));
    };
    el.onclick = (e) => {
      const p = e.target.closest('[data-p]'), s = e.target.closest('[data-s]'), d = e.target.closest('[data-del]'), a = e.target.closest('[data-acc-url]');
      if (a) { playUrl(a.dataset.accUrl, a.dataset.accName); renderPanel(); }
      else if (p) { const m = MPRE[+p.dataset.p]; playUrl(m.url, m.name); renderPanel(); }
      else if (s) { const m = S.music.saved[+s.dataset.s]; playUrl(m.url, m.name); renderPanel(); }
      else if (d) { const i = +d.dataset.del, m = S.music.saved.splice(i, 1)[0]; save(); renderPanel(); toast(t('t.deleted'), t('undo'), () => { S.music.saved.splice(i, 0, m); save(); if (cur === 'music') renderPanel(); }); }
    };
  }

  // scenes
  const thumbs = {};
  let bgTab = null, vcat = 'all', vq = '';
  function setVideo(id, url) {
    S.bg = { ...S.bg, type: 'yt', yt: url || ytUrl(id), lib: url ? '' : id }; save(); applyBg();
  }
  function panelScenes(el) {
    if (!bgTab) bgTab = S.bg.type === 'yt' ? (S.bg.lib ? 'lib' : 'yt') : (S.bg.type === 'scene' ? 'scene' : 'own');
    const tab = (id, k) => `<button type="button" class="chip${bgTab === id ? ' on' : ''}" data-tab="${id}" aria-pressed="${bgTab === id}">${esc(t(k))}</button>`;
    el.innerHTML = `
      <div class="sec"><div class="chips" id="bgTabs">${tab('lib', 'bg.lib')}${tab('scene', 'bg.anim')}${tab('yt', 'bg.yt')}${tab('own', 'bg.own')}</div></div>
      <div id="bgPane"></div>
      <div class="sec"><h3>${esc(t('bg.look'))}</h3>
        <div class="row"><span class="lbl" style="flex:none;width:150px">${esc(t('bg.dim'))}</span><input type="range" id="dimR" min="0" max="80" value="${S.dim}" aria-label="${esc(t('bg.dim'))}"></div>
        <div class="row"><span class="lbl" style="flex:none;width:150px">${esc(t('bg.blur'))}</span><input type="range" id="blurR" min="0" max="24" value="${S.blur}" aria-label="${esc(t('bg.blur'))}"></div>
        ${spaceRow()}
        <div class="row sp"><span class="lbl">${esc(t('bg.animate'))}</span><label class="sw"><input type="checkbox" id="animC" ${S.anim ? 'checked' : ''} aria-label="${esc(t('bg.animate'))}"><i></i></label></div>
      </div>`;
    $$('#bgTabs .chip', el).forEach((b) => b.onclick = () => { bgTab = b.dataset.tab; renderPanel(); });
    const dimR = $('#dimR', el), blurR = $('#blurR', el); setP(dimR); setP(blurR);
    dimR.oninput = () => { S.dim = +dimR.value; setP(dimR); applyLook(); save(); };
    blurR.oninput = () => { S.blur = +blurR.value; setP(blurR); applyLook(); save(); };
    wireSpace(el);
    $('#animC', el).onchange = (e) => { S.anim = e.target.checked; SC.animate(S.anim); save(); };
    const pane = $('#bgPane', el);
    if (bgTab === 'lib') {
      const cats = ['all', 'fav', ...LIB.videoCats];
      pane.innerHTML = `<div class="sec">
        <label class="vsearch"><svg><use href="#i-search"/></svg><input class="inp" id="vq" type="search" placeholder="${esc(t('bg.search'))}" value="${esc(vq)}" autocomplete="off" aria-label="${esc(t('bg.search'))}"></label>
        <div class="chips vcats">${cats.map((c) => `<button type="button" class="chip${vcat === c ? ' on' : ''}" data-vc="${c}" aria-pressed="${vcat === c}">${c === 'fav' ? '<svg><use href="#i-heart"/></svg>' : ''}${esc(c === 'all' ? t('bg.all') : c === 'fav' ? t('bg.favs') : t('vcat.' + c))}</button>`).join('')}</div>
        <div class="vgrid" id="vgrid"></div>
        <p class="hint">${esc(t('bg.libHint'))}</p></div>`;
      const draw = () => {
        const q = vq.trim().toLowerCase(), curId = S.bg.type === 'yt' ? ytIdOf(S.bg.yt) : null;
        const list = LIB.videos.filter((v) => (vcat === 'all' || (vcat === 'fav' ? S.favs.includes(v.id) : v.cat === vcat)) &&
          (!q || v.name.toLowerCase().includes(q) || v.cat.includes(q) || t('vcat.' + v.cat).toLowerCase().includes(q)));
        $('#vgrid', pane).innerHTML = list.map((v) => { const on = v.id === curId, fav = S.favs.includes(v.id); return `
          <div class="vc${on ? ' on' : ''}">
            <button type="button" class="vpick" data-v="${v.id}" aria-pressed="${on}"><img loading="lazy" decoding="async" alt="" src="${LIB.thumb(v.id)}"><span>${esc(v.name)}</span></button>
            <button type="button" class="vfav${fav ? ' on' : ''}" data-fav="${v.id}" aria-pressed="${fav}" aria-label="${esc(t('bg.fav'))}" title="${esc(t('bg.fav'))}"><svg><use href="#i-heart"/></svg></button>
          </div>`; }).join('') || `<p class="empty">${esc(t(vcat === 'fav' && !q ? 'bg.noFav' : 'bg.none'))}</p>`;
      };
      draw();
      $('#vq', pane).oninput = (e) => { vq = e.target.value; draw(); };
      pane.onclick = (e) => {
        const c = e.target.closest('[data-vc]'), v = e.target.closest('[data-v]'), f = e.target.closest('[data-fav]');
        if (c) { vcat = c.dataset.vc; $$('[data-vc]', pane).forEach((x) => { x.classList.toggle('on', x === c); x.setAttribute('aria-pressed', x === c); }); draw(); }
        else if (f) { const id = f.dataset.fav; S.favs = S.favs.includes(id) ? S.favs.filter((x) => x !== id) : [id, ...S.favs]; save(); draw(); }
        else if (v) { setVideo(v.dataset.v); draw(); if (!$('.spaceVol', el)) renderPanel(); }
      };
    } else if (bgTab === 'scene') {
      pane.innerHTML = `<div class="sec"><div class="scgrid">${SC.list.map((x) => { const on = S.bg.type === 'scene' && S.bg.id === x.id; return `<button type="button" class="sc${on ? ' on' : ''}" data-sc="${x.id}" aria-pressed="${on}">${thumbs[x.id] ? `<img alt="" src="${thumbs[x.id]}">` : '<canvas></canvas>'}<span>${esc(t('scene.' + x.id))}</span></button>`; }).join('')}</div>
        <p class="hint">${esc(t('bg.sceneHint'))}</p></div>`;
      const todo = $$('.sc', pane).filter((b) => b.querySelector('canvas'));
      const next = () => { const b = todo.shift(); if (!b || !b.isConnected) return; const c = b.querySelector('canvas'); SC.thumb(b.dataset.sc, c); try { thumbs[b.dataset.sc] = c.toDataURL('image/jpeg', 0.82); } catch (e) {} requestAnimationFrame(next); };
      requestAnimationFrame(next);
      pane.onclick = (e) => { const b = e.target.closest('[data-sc]'); if (!b) return; const was = S.bg.type; S.bg = { ...S.bg, type: 'scene', id: b.dataset.sc }; save(); applyBg(); if (was === 'yt') renderPanel(); else $$('.sc', pane).forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); };
    } else if (bgTab === 'yt') {
      pane.innerHTML = `<div class="sec">
        <form class="addtask" id="ytForm"><input class="inp" id="ytIn" placeholder="https://www.youtube.com/watch?v=…" value="${esc(S.bg.lib ? '' : S.bg.yt)}" autocomplete="off" aria-label="${esc(t('bg.ytAria'))}"><button class="btn" type="submit">${esc(t('bg.set'))}</button></form>
        <div class="err" id="ytErr" role="alert"></div>
        <p class="hint" style="margin-top:2px">${t('bg.ytHintHtml')}</p></div>`;
      $('#ytForm', pane).onsubmit = (e) => {
        e.preventDefault(); const u = $('#ytIn').value.trim(), id = ytIdOf(u);
        if (!id) { $('#ytErr').textContent = t('err.ytVideo'); return; }
        $('#ytErr').textContent = ''; setVideo(id, VID[id] ? null : u); toast(t('t.bgChanged')); renderPanel();
      };
    } else {
      pane.innerHTML = `<div class="sec">
        <label class="drop" id="drop"><svg><use href="#i-upload"/></svg><span>${esc(t('bg.drop'))}</span><input type="file" id="bgFile" accept="image/*,video/*"></label>
        ${S.bg.type === 'file' ? `<div class="row sp" style="margin-top:10px"><span class="hint" style="margin:0">${esc(t('bg.current', { f: S.bg.file || '—' }))}</span><button class="btn ghost" type="button" id="bgRm">${esc(t('bg.remove'))}</button></div>` : ''}
        <p class="hint">${esc(t('bg.fileHint'))}</p></div>
        <div class="sec"><h3>${esc(t('bg.imgUrl'))}</h3><form class="addtask" id="urlForm"><input class="inp" id="urlIn" placeholder="https://…/image.jpg" value="${esc(S.bg.url)}" autocomplete="off" aria-label="${esc(t('bg.imgAria'))}"><button class="btn" type="submit">${esc(t('bg.set'))}</button></form><div class="err" id="urlErr" role="alert"></div></div>`;
      const fileIn = $('#bgFile', pane), drop = $('#drop', pane);
      const useFile = async (f) => {
        if (!f || !/^(image|video)\//.test(f.type)) { toast(t('t.onlyMedia')); return; }
        try { await idbPut('bg', f); S.bg = { ...S.bg, type: 'file', file: f.name }; save(); await applyBg(); toast(t('t.bgChanged')); renderPanel(); }
        catch (e) { toast(t('t.fileFail')); }
      };
      fileIn.onchange = () => useFile(fileIn.files[0]);
      drop.ondragover = (e) => { e.preventDefault(); drop.classList.add('over'); };
      drop.ondragleave = () => drop.classList.remove('over');
      drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove('over'); useFile(e.dataTransfer.files[0]); };
      const rm = $('#bgRm', pane); if (rm) rm.onclick = () => { S.bg = { ...S.bg, type: 'scene' }; save(); applyBg(); renderPanel(); };
      $('#urlForm', pane).onsubmit = (e) => {
        e.preventDefault(); const v = $('#urlIn').value.trim();
        if (!/^https?:\/\/\S+$/i.test(v)) { $('#urlErr').textContent = t('err.imgUrl'); return; }
        $('#urlErr').textContent = ''; S.bg = { ...S.bg, type: 'url', url: v }; save(); applyBg();
      };
    }
  }

  // music accounts: YouTube (Google OAuth, read-only), Spotify (PKCE), Yandex (sign-in on Yandex itself)
  const MA = { yt: null, ytErr: '', ytTok: null, ytExp: 0, sp: null, spErr: '', busy: '' };
  const accList = (items, prov) => items.length ? `<ul class="mlist acclist">${items.map((x) => `<li class="mi${x.priv ? ' off' : ''}"><i class="c-${prov}"></i>${x.img ? `<img class="mimg" alt="" loading="lazy" src="${esc(x.img)}">` : ''}<button type="button" class="go" ${x.priv ? 'disabled' : `data-acc-url="${esc(x.url)}" data-acc-name="${esc(x.name)}"`}>${esc(x.name)}<small>${esc(x.priv ? t('mus.ytPriv') : (x.count != null ? t('mus.items', { n: x.count }) : ''))}</small></button></li>`).join('')}</ul>` : `<p class="hint" style="margin:4px 0 10px">${esc(t('mus.ytEmpty'))}</p>`;
  function musicAccounts() {
    const spState = !SP.configured ? t('mus.spSoon') : SP.connected ? t('mus.spOn') : t('mus.spOff');
    const spBtns = !SP.configured ? '' : SP.connected
      ? `<button class="btn ghost sm" type="button" id="spLists"${MA.busy === 'sp' ? ' disabled' : ''}>${esc(t('mus.myLists'))}</button><button class="ib sm" type="button" id="spOut" title="${esc(t('mus.disconnect'))}" aria-label="${esc(t('mus.disconnect'))}"><svg><use href="#i-out"/></svg></button>`
      : `<button class="btn ghost sm" type="button" id="spIn">${esc(t('mus.connect'))}</button>`;
    return `<div class="sec"><h3>${esc(t('mus.accounts'))}</h3>
      <div class="accrow"><i class="c-youtube"></i><div><b>YouTube</b><small>${esc(me ? me.email || t('mus.ytAcc') : t('mus.ytAcc'))}</small></div><button class="btn ghost sm" type="button" id="ytLists"${MA.busy === 'yt' ? ' disabled' : ''}>${esc(MA.busy === 'yt' ? t('acc.loading') : t('mus.myLists'))}</button></div>
      ${MA.ytErr ? `<div class="err">${esc(MA.ytErr)}</div>` : ''}${MA.yt ? accList(MA.yt, 'youtube') : ''}
      <div class="accrow"><i class="c-spotify"></i><div><b>Spotify</b><small>${esc(spState)}</small></div>${spBtns}</div>
      ${MA.spErr ? `<div class="err">${esc(MA.spErr)}</div>` : ''}${MA.sp ? accList(MA.sp, 'spotify') : ''}
      <div class="accrow"><i class="c-yandex"></i><div><b>Yandex Music</b><small>${esc(t('mus.yaAcc'))}</small></div><a class="btn ghost sm" href="https://passport.yandex.ru/auth?retpath=https%3A%2F%2Fmusic.yandex.ru%2F" target="_blank" rel="noopener"><svg><use href="#i-link"/></svg>${esc(t('mus.yaLogin'))}</a></div>
    </div>`;
  }
  async function ytPlaylists() {
    if (!window.SokinCloud) { MA.ytErr = t('acc.offline'); return; }
    if (!MA.ytTok || Date.now() > MA.ytExp) { MA.ytTok = await window.SokinCloud.youtubeToken(); MA.ytExp = Date.now() + 50 * 60000; }
    const r = await fetch('https://www.googleapis.com/youtube/v3/playlists?part=snippet,status,contentDetails&mine=true&maxResults=50', { headers: { Authorization: 'Bearer ' + MA.ytTok } });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const why = j.error && j.error.errors && j.error.errors[0] && j.error.errors[0].reason; if (r.status === 401) MA.ytTok = null; throw new Error(why === 'youtubeSignupRequired' || why === 'channelNotFound' ? 'nochannel' : 'http'); }
    MA.yt = (j.items || []).map((x) => ({ name: x.snippet.title, url: 'https://www.youtube.com/playlist?list=' + x.id, count: x.contentDetails ? x.contentDetails.itemCount : null, priv: x.status && x.status.privacyStatus === 'private', img: x.snippet.thumbnails && x.snippet.thumbnails.default ? x.snippet.thumbnails.default.url : '' }));
  }
  function wireMusicAccounts(el) {
    const run = async (k, fn) => { MA.busy = k; renderPanel(); try { await fn(); } finally { MA.busy = ''; if (cur === 'music') renderPanel(); } };
    const yb = $('#ytLists', el);
    if (yb) yb.onclick = () => run('yt', async () => {
      MA.ytErr = '';
      try { await ytPlaylists(); }
      catch (e) { const c = e && e.code; if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request') return; MA.ytErr = e && e.message === 'nochannel' ? t('mus.ytNoChannel') : (c ? t('acc.fail', { e: c.replace('auth/', '') }) : t('mus.ytErr')); }
    });
    const si = $('#spIn', el); if (si) si.onclick = () => SP.login();
    const so = $('#spOut', el); if (so) so.onclick = () => { SP.logout(); MA.sp = null; MA.spErr = ''; renderPanel(); toast(t('t.spOut')); };
    const sl = $('#spLists', el);
    if (sl) sl.onclick = () => run('sp', async () => {
      MA.spErr = '';
      try { MA.sp = (await SP.playlists()).map((x) => ({ name: x.name, url: 'https://open.spotify.com/playlist/' + x.id, count: x.count, img: x.img })); }
      catch (e) { MA.spErr = e.message === 'forbidden' ? t('mus.spNotAllowed') : t('mus.spErr'); }
    });
  }

  // ---------- account & sync (Firebase, optional) ----------
  const SYNC = ['name', 'lang', 'h24', 'accent', 'dur', 'longEvery', 'autoBreak', 'autoFocus', 'bell', 'bellVol', 'goal', 'dim', 'blur', 'anim', 'showQuote', 'autoHide', 'bg', 'tasks', 'active', 'est', 'notes', 'log', 'done', 'favs'];
  const DEV = (() => { let d = ''; try { d = localStorage.getItem('sokin:dev') || ''; if (!d) { d = uid() + uid(); localStorage.setItem('sokin:dev', d); } } catch (e) { d = uid(); } return d; })();
  const hash = (str) => { let h = 5381; for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0; return (h >>> 0).toString(36) + ':' + str.length; };
  const rec = { get() { try { return JSON.parse(localStorage.getItem('sokin:sync')) || {}; } catch (e) { return {}; } }, set(v) { try { localStorage.setItem('sokin:sync', JSON.stringify(v)); } catch (e) {} } };
  let CL = null, syncState = 'off', lastJson = '', clTimer = null;
  function syncPart() {
    const o = {}; for (const k of SYNC) o[k] = S[k];
    if (S.bg.type === 'file') delete o.bg; // the uploaded file stays on this device
    o.snd = { master: S.snd.master, space: S.snd.space, vols: S.snd.vols };
    o.music = { saved: S.music.saved };
    return o;
  }
  function applyPart(o) {
    applying = true;
    const lang0 = S.lang, bg0 = JSON.stringify(S.bg);
    const base = clone(syncPart()); if (!base.bg) base.bg = clone(S.bg);
    merge(base, o);
    for (const k of SYNC) if (!(k === 'bg' && S.bg.type === 'file')) S[k] = base[k];
    S.snd.master = base.snd.master; S.snd.space = base.snd.space; S.snd.vols = { ...S.snd.vols, ...base.snd.vols };
    S.music.saved = base.music.saved;
    if (!T.running) T.left = Math.min(T.left, durOf(T.mode));
    saveNow();
    if (S.lang !== lang0) S.lang = I.set(S.lang);
    applyStatic(); applyLook();
    if (JSON.stringify(S.bg) !== bg0) applyBg();
    AU.setMaster(S.snd.master); for (const id of S.snd.on) AU.setVol(id, S.snd.vols[id]); ytVol();
    renderClock(); renderTimer(); renderDay(); renderCurTask(); pickQuote();
    const typing = document.activeElement && document.activeElement.closest && document.activeElement.closest('#dBody input, #dBody textarea');
    if (cur && !typing) renderPanel();
    lastJson = JSON.stringify(syncPart());
    applying = false;
  }
  const seeds = () => ['uz', 'ru', 'en'].flatMap((l) => [1, 2, 3].map((i) => { const p = I.lang; I.set(l); const v = t('seed.' + i); I.set(p); return v; }));
  function unionPart(r) {
    const l = syncPart(), o = { ...r }, sd = seeds();
    const by = (a, b, key) => { const m = new Map(); for (const x of a || []) m.set(key(x), x); for (const x of b || []) if (!m.has(key(x))) m.set(key(x), x); return [...m.values()]; };
    o.tasks = by(r.tasks, l.tasks.filter((x) => !(sd.includes(x.text) && !x.spent && !x.done)), (x) => x.id).sort((a, b) => (a.at || 0) - (b.at || 0));
    o.log = by(r.log, l.log, (x) => x.at + ':' + x.d).sort((a, b) => (a.at || 0) - (b.at || 0));
    o.done = by(r.done, l.done, (x) => x.id + ':' + x.at);
    o.favs = [...new Set([...(r.favs || []), ...l.favs])];
    o.music = { saved: by(r.music && r.music.saved, l.music.saved, (x) => x.url) };
    const ln = (l.notes || '').trim(), rn = (r.notes || '').trim();
    o.notes = !ln ? (r.notes || '') : !rn ? l.notes : rn.includes(ln) ? r.notes : ln.includes(rn) ? l.notes : r.notes + '\n\n———\n\n' + l.notes;
    if (!o.active || !o.tasks.some((x) => x.id === o.active)) o.active = l.active;
    return o;
  }
  function setSync(st) {
    syncState = st;
    const d = $('#syncDot'); d.className = 'dot' + (me ? ' s-' + st : '');
    const x = $('#syncTxt'); if (x) x.textContent = t('acc.s.' + st);
  }
  async function pushNow(force) {
    clearTimeout(pushT);
    if (!me || !CL) return;
    const j = JSON.stringify(syncPart());
    if (j === lastJson && !force) return;
    lastJson = j; S.updatedAt = Date.now(); saveNow();
    setSync('busy');
    try { await CL.save({ v: 1, at: S.updatedAt, dev: DEV, data: j }); rec.set({ uid: me.uid, at: S.updatedAt, h: hash(j) }); setSync('ok'); }
    catch (e) { lastJson = ''; setSync('err'); clearTimeout(pushT); pushT = setTimeout(pushNow, 30000); }
  }
  async function onUser(u) {
    const was = me; me = u; renderAcct();
    if (!u) { setSync('off'); if (cur === 'account' || cur === 'music') renderPanel(); if (was) toast(t('t.signedOut')); return; }
    setSync('busy');
    try {
      const doc = await CL.load();
      const r = rec.get(), mine = r.uid === u.uid, localJ = JSON.stringify(syncPart());
      if (!doc || !doc.data) await pushNow(true);
      else {
        const remote = JSON.parse(doc.data);
        const localChanged = !mine || hash(localJ) !== r.h, remoteChanged = !mine || doc.at !== r.at;
        if (remoteChanged && !localChanged) { applyPart(remote); S.updatedAt = doc.at; saveNow(); rec.set({ uid: u.uid, at: doc.at, h: hash(lastJson) }); }
        else if (remoteChanged && localChanged) { applyPart(unionPart(remote)); await pushNow(true); }
        else if (localChanged) await pushNow(true);
        else lastJson = localJ;
      }
      CL.watch((d) => {
        if (!me || !d || !d.data || d.dev === DEV || d.at === rec.get().at) return;
        applyPart(JSON.parse(d.data)); S.updatedAt = d.at; saveNow(); rec.set({ uid: me.uid, at: d.at, h: hash(lastJson) }); setSync('ok');
      });
      setSync('ok');
    } catch (e) { setSync('err'); }
    if (!S.name && u.displayName) { S.name = u.displayName.split(' ')[0].slice(0, 40); save(); renderClock(); }
    if (!was) toast(t('t.signedIn', { n: (u.displayName || u.email || '').split(' ')[0] }));
    if (cur === 'account' || cur === 'music') renderPanel();
  }
  function renderAcct() {
    const img = $('#acctImg'), b = $('#btnAcct');
    const pic = !!(me && me.photoURL);
    if (pic) { img.onerror = () => { img.hidden = true; b.querySelector('svg').style.display = ''; }; img.src = me.photoURL; }
    else img.removeAttribute('src');
    img.hidden = !pic; b.querySelector('svg').style.display = pic ? 'none' : '';
    b.classList.toggle('in', !!me);
  }
  function initCloud() {
    if (CL || !window.SokinCloud) return;
    clearTimeout(clTimer); CL = window.SokinCloud; CL.onUser(onUser);
    if (cur === 'account') renderPanel();
  }
  function panelAccount(el) {
    if (!CL) { el.innerHTML = `<p class="hint">${esc(t(clTimer === 'x' ? 'acc.offline' : 'acc.loading'))}</p>`; return; }
    if (!me) {
      el.innerHTML = `<div class="sec acchero">
        <svg class="big"><use href="#i-cloud"/></svg>
        <h3>${esc(t('acc.title'))}</h3><p>${esc(t('acc.why'))}</p>
        <button class="btn gbtn" type="button" id="gIn"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>${esc(t('acc.google'))}</button>
        <div class="err" id="accErr" role="alert"></div>
        <p class="hint">${esc(t('acc.privacy'))}</p></div>`;
      $('#gIn', el).onclick = async () => {
        try { await CL.signIn(); }
        catch (e) { const c = (e && e.code) || ''; if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request') return; const x = $('#accErr'); if (x) x.textContent = t('acc.fail', { e: c.replace('auth/', '') || 'error' }); }
      };
      return;
    }
    el.innerHTML = `
      <div class="sec"><div class="me">${me.photoURL ? `<img alt="" referrerpolicy="no-referrer" src="${esc(me.photoURL)}">` : '<svg><use href="#i-user"/></svg>'}<div><b>${esc(me.displayName || '')}</b><span>${esc(me.email || '')}</span></div></div></div>
      <div class="sec"><h3>${esc(t('acc.sync'))}</h3>
        <div class="row sp"><span class="lbl"><i class="sdot s-${syncState}"></i><span id="syncTxt">${esc(t('acc.s.' + syncState))}</span></span><button class="btn ghost" type="button" id="syncNow"><svg><use href="#i-cloud"/></svg>${esc(t('acc.syncNow'))}</button></div>
        <p class="hint">${esc(t('acc.syncHint'))}</p></div>
      <div class="sec"><h3>${esc(t('acc.music'))}</h3><p class="hint" style="margin-top:0">${esc(t('acc.musicHint'))}</p><button class="btn ghost" type="button" id="toMusic"><svg><use href="#i-music"/></svg>${esc(t('acc.openMusic'))}</button></div>
      <div class="sec"><button class="btn danger" type="button" id="gOut"><svg><use href="#i-out"/></svg>${esc(t('acc.out'))}</button><p class="hint">${esc(t('acc.outHint'))}</p></div>`;
    $('#syncNow', el).onclick = async () => { await pushNow(true); if (syncState === 'ok') toast(t('t.synced')); };
    $('#toMusic', el).onclick = () => openPanel('music');
    $('#gOut', el).onclick = async () => { await pushNow(); CL.signOut(); MA.yt = null; MA.ytTok = null; };
  }
  addEventListener('sokin:cloud', initCloud);
  clTimer = setTimeout(() => { if (!CL) { clTimer = 'x'; if (cur === 'account') renderPanel(); } }, 12000);

  // stats
  function panelStats(el) {
    const days = byDay(), now = new Date(), tk = dkey(now);
    const today = days[tk] || 0;
    const mon = new Date(now); mon.setHours(0, 0, 0, 0); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
    let week = 0; for (let d = new Date(mon); d <= now; d.setDate(d.getDate() + 1)) week += days[dkey(d)] || 0;
    let streak = 0; const sd = new Date(now); if (!days[tk]) sd.setDate(sd.getDate() - 1);
    while (days[dkey(sd)] > 0) { streak++; sd.setDate(sd.getDate() - 1); }
    const total = S.log.reduce((a, l) => a + l.m, 0), sessions = S.log.filter((l) => l.full).length;
    const active = Object.values(days).filter((v) => v > 0);
    const best = Object.entries(days).sort((a, b) => b[1] - a[1])[0];
    const last = []; for (let i = 13; i >= 0; i--) { const d = new Date(now); d.setDate(d.getDate() - i); last.push([d, days[dkey(d)] || 0]); }
    const max = Math.max(60, ...last.map((x) => x[1]));
    const start = new Date(mon); start.setDate(start.getDate() - 25 * 7);
    const lvl = (m) => (m <= 0 ? '' : m < 30 ? 'l1' : m < 90 ? 'l2' : m < 180 ? 'l3' : 'l4');
    const cells = []; for (let i = 0; i < 26 * 7; i++) { const d = new Date(start); d.setDate(start.getDate() + i); const m = days[dkey(d)] || 0; cells.push(`<i class="${d > now ? 'fut' : lvl(m)}" title="${esc(fmtDay(d))}: ${esc(fmtMin(m))}"></i>`); }
    const bestD = best && best[1] > 0 ? new Date(+best[0].slice(0, 4), +best[0].slice(5, 7) - 1, +best[0].slice(8)) : null;
    el.innerHTML = `
      <div class="cards">
        <div class="card hl"><b>${esc(fmtCard(today))}</b><span>${esc(t('st.today'))}</span></div>
        <div class="card"><b>${esc(fmtCard(week))}</b><span>${esc(t('st.week'))}</span></div>
        <div class="card"><b>${esc(t('n.days', { n: streak }))}</b><span>${esc(t('st.streak'))}</span></div>
        <div class="card"><b>${sessions}</b><span>${esc(t('st.sessions'))}</span></div>
        <div class="card"><b>${esc(fmtCard(total))}</b><span>${esc(t('st.total'))}</span></div>
        <div class="card"><b>${S.done.length}</b><span>${esc(t('st.tasks'))}</span></div>
      </div>
      <div class="sec"><h3>${esc(t('st.last14'))}</h3>
        <div class="bars">${last.map(([d, m], i) => { const h = (m / max * 100).toFixed(1); return `<div class="bar${i === 13 ? ' today' : ''}" title="${esc(fmtDay(d))}: ${esc(fmtMin(m))}"><i style="height:${h}%"></i>${m > 0 ? `<em style="bottom:calc(${h}% + 3px)">${esc(fmtShort(m))}</em>` : ''}</div>`; }).join('')}</div>
        <div class="blabels">${last.map(([d]) => `<span>${d.getDate()}</span>`).join('')}</div>
      </div>
      <div class="sec"><h3>${esc(t('st.heat'))}</h3>
        <div class="heat">${cells.join('')}</div>
        <div class="hlegend"><span>${esc(t('st.range', { d: fmtDay(start) }))}</span><span class="sw5">${esc(t('st.less'))} <i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i> ${esc(t('st.more'))}</span></div>
      </div>
      <div class="sec"><h3>${esc(t('st.summary'))}</h3>
        <div class="row sp"><span class="lbl">${esc(t('st.goalDays'))}</span><b>${active.filter((v) => v >= S.goal * 60).length}</b></div>
        <div class="row sp"><span class="lbl">${esc(t('st.avg'))}</span><b>${active.length ? esc(fmtMin(active.reduce((a, b) => a + b, 0) / active.length)) : '—'}</b></div>
        <div class="row sp"><span class="lbl">${esc(t('st.best'))}</span><b>${bestD ? `${esc(fmtMin(best[1]))} · ${esc(fmtDay(bestD))}` : '—'}</b></div>
      </div>
      ${S.log.length ? '' : `<p class="empty">${esc(t('st.empty'))}</p>`}
      <p class="hint">${esc(t('st.hint'))}</p>`;
  }

  // notes
  function panelNotes(el) {
    el.innerHTML = `<textarea class="inp" id="notesIn" style="min-height:min(56vh,520px)" placeholder="${esc(t('notes.ph'))}" aria-label="${esc(t('panel.notes'))}"></textarea>
      <div class="row sp" style="margin-top:10px"><span class="hint" id="notesInfo" style="margin:0"></span><div class="row" style="margin:0"><button class="btn ghost" type="button" id="nCopy"><svg><use href="#i-copy"/></svg>${esc(t('notes.copy'))}</button><button class="btn ghost" type="button" id="nClear">${esc(t('notes.clear'))}</button></div></div>`;
    const ta = $('#notesIn', el), info = $('#notesInfo', el);
    const upd = () => { const w = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0; info.textContent = `${t('n.words', { n: w })} · ${t('notes.auto')}`; };
    ta.value = S.notes; upd();
    ta.oninput = () => { S.notes = ta.value; save(); upd(); };
    $('#nCopy', el).onclick = () => {
      const p = navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(ta.value) : Promise.reject();
      p.then(() => toast(t('t.copied')), () => { ta.select(); toast(t('t.pressCopy')); });
    };
    $('#nClear', el).onclick = () => { if (!ta.value) return; const old = ta.value; ta.value = ''; S.notes = ''; save(); upd(); toast(t('t.notesCleared'), t('undo'), () => { S.notes = old; ta.value = old; save(); upd(); }); };
    if (matchMedia('(min-width:641px)').matches) setTimeout(() => ta.focus(), 350);
  }

  // settings
  function panelSettings(el) {
    const sw = (id, on, k) => `<label class="sw"><input type="checkbox" id="${id}" ${on ? 'checked' : ''} aria-label="${esc(t(k))}"><i></i></label>`;
    const row = (k, ctl) => `<div class="row sp"><span class="lbl">${esc(t(k))}</span>${ctl}</div>`;
    const num = (id, min, max, val, step) => `<input class="inp num" type="number" id="${id}" min="${min}" max="${max}"${step ? ` step="${step}"` : ''} value="${val}">`;
    const keys = [['Space', 'k.space'], ['R', 'k.r'], ['N', 'k.n'], ['T', 'panel.tasks'], ['S', 'panel.sounds'], ['M', 'panel.music'], ['B', 'panel.scenes'], ['G', 'panel.stats'], ['E', 'panel.notes'], ['F', 'btn.full'], ['Z', 'btn.zen'], ['L', 'k.l'], ['Esc', 'k.esc']];
    el.innerHTML = `
      <div class="sec"><h3>${esc(t('set.you'))}</h3><input class="inp" id="setName" placeholder="${esc(t('set.name'))}" maxlength="40" value="${esc(S.name)}" aria-label="${esc(t('set.name'))}"></div>
      <div class="sec"><h3>${esc(t('set.lang'))}</h3><div class="chips" id="langs">${I.LANGS.map((l) => `<button type="button" class="chip${I.lang === l.id ? ' on' : ''}" data-lang="${l.id}" aria-pressed="${I.lang === l.id}">${esc(l.label)}</button>`).join('')}</div></div>
      <div class="sec"><h3>${esc(t('set.timer'))}</h3>
        <div class="chips" style="margin-bottom:12px"><button type="button" class="chip" data-pre="25,5,15">25 / 5</button><button type="button" class="chip" data-pre="50,10,20">50 / 10</button><button type="button" class="chip" data-pre="90,20,30">90 / 20</button></div>
        ${row('set.focus', num('dFocus', 1, 240, S.dur.focus))}
        ${row('set.short', num('dShort', 1, 60, S.dur.short))}
        ${row('set.long', num('dLong', 1, 90, S.dur.long))}
        ${row('set.every', num('lEvery', 2, 12, S.longEvery))}
        ${row('set.goal', num('goal', 0.5, 16, S.goal, 0.5))}
        ${row('set.autoBreak', sw('aBreak', S.autoBreak, 'set.autoBreak'))}
        ${row('set.autoFocus', sw('aFocus', S.autoFocus, 'set.autoFocus'))}
      </div>
      <div class="sec"><h3>${esc(t('set.signal'))}</h3>
        <div class="row"><select class="inp" id="bell" aria-label="${esc(t('set.signalAria'))}">${['bell', 'soft', 'gong', 'none'].map((v) => `<option value="${v}" ${S.bell === v ? 'selected' : ''}>${esc(t('set.' + v))}</option>`).join('')}</select><button class="btn ghost" type="button" id="bellTest">${esc(t('set.test'))}</button></div>
        <div class="row"><span class="lbl" style="flex:none;width:110px">${esc(t('set.volume'))}</span><input type="range" id="bellVol" min="0" max="100" value="${S.bellVol}" aria-label="${esc(t('set.volume'))}"></div>
        ${row('set.notif', sw('notif', S.notify, 'set.notif'))}
      </div>
      <div class="sec"><h3>${esc(t('set.look'))}</h3>
        <div class="swatches" style="margin-bottom:14px">${ACCENTS.map((c) => `<button type="button" class="swatch${S.accent === c ? ' on' : ''}" data-acc="${c}" style="background:${c}" aria-label="${esc(t('set.color', { c }))}" aria-pressed="${S.accent === c}"></button>`).join('')}</div>
        ${row('set.h24', sw('h24', S.h24, 'set.h24'))}
        ${row('set.quote', sw('showQ', S.showQuote, 'set.quote'))}
        ${row('set.autoHide', sw('autoH', S.autoHide, 'set.autoHide'))}
      </div>
      <div class="sec"><h3>${esc(t('set.data'))}</h3>
        <div class="row"><button class="btn ghost" type="button" id="exp">${esc(t('set.export'))}</button><label class="btn ghost" tabindex="0" id="impL">${esc(t('set.import'))}<input type="file" id="imp" accept="application/json,.json" hidden></label></div>
        <div class="row"><button class="btn danger" type="button" id="wipe">${esc(t('set.wipe'))}</button></div>
        <p class="hint">${esc(t('set.dataHint'))}</p>
      </div>
      <div class="sec"><h3>${esc(t('set.keys'))}</h3><div class="keys">${keys.map(([k, d]) => `<kbd>${k}</kbd><span>${esc(noKbd(t(d)))}</span>`).join('')}</div></div>
      <p class="hint" style="margin-top:22px">${esc(t('set.foot'))}</p>`;
    $('#setName', el).oninput = (e) => { S.name = e.target.value.trim(); save(); renderClock(); };
    $$('[data-lang]', el).forEach((b) => b.onclick = () => setLang(b.dataset.lang));
    const numIn = (id, fn) => { const i = $('#' + id, el); i.onchange = () => { const v = parseFloat(i.value); if (isNaN(v)) { i.value = i.defaultValue; return; } const c = Math.min(+i.max, Math.max(+i.min, v)); i.value = c; fn(c); save(); renderTimer(); renderDay(); }; };
    const setDur = (m, v) => { const full = T.left === durOf(m) && !T.running; S.dur[m] = Math.round(v); if (T.mode === m && full) T.left = durOf(m); };
    numIn('dFocus', (v) => setDur('focus', v)); numIn('dShort', (v) => setDur('short', v)); numIn('dLong', (v) => setDur('long', v));
    numIn('lEvery', (v) => { S.longEvery = Math.round(v); }); numIn('goal', (v) => { S.goal = v; });
    $$('[data-pre]', el).forEach((b) => b.onclick = () => { const [f, s, l] = b.dataset.pre.split(',').map(Number); setDur('focus', f); setDur('short', s); setDur('long', l); save(); renderTimer(); renderPanel(); toast(t('t.preset', { f, s })); });
    const chk = (id, fn) => { $('#' + id, el).onchange = (e) => { fn(e.target.checked); save(); }; };
    chk('aBreak', (v) => { S.autoBreak = v; }); chk('aFocus', (v) => { S.autoFocus = v; });
    chk('h24', (v) => { S.h24 = v; renderClock(); }); chk('showQ', (v) => { S.showQuote = v; applyLook(); }); chk('autoH', (v) => { S.autoHide = v; poke(); });
    chk('notif', async (v) => {
      if (!v) { S.notify = false; return; }
      if (!('Notification' in window)) { S.notify = false; $('#notif').checked = false; toast(t('t.notifNo')); return; }
      const p = await Notification.requestPermission().catch(() => 'denied');
      S.notify = p === 'granted'; $('#notif').checked = S.notify; save();
      toast(t(S.notify ? 't.notifOn' : 't.notifDenied'));
    });
    $('#bell', el).onchange = (e) => { S.bell = e.target.value; save(); AU.chime(S.bell, S.bellVol); };
    $('#bellTest', el).onclick = () => AU.chime(S.bell === 'none' ? 'bell' : S.bell, S.bellVol);
    const bv = $('#bellVol', el); setP(bv); bv.oninput = () => { S.bellVol = +bv.value; setP(bv); save(); };
    $$('[data-acc]', el).forEach((b) => b.onclick = () => { S.accent = b.dataset.acc; applyLook(); save(); $$('.swatch', el).forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); });
    $('#impL', el).onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('#imp').click(); } };
    $('#exp', el).onclick = () => {
      const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = `sokin-${dkey()}.json`; document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast(t('t.exported'));
    };
    $('#imp', el).onchange = async (e) => {
      const f = e.target.files[0]; e.target.value = ''; if (!f) return;
      try {
        const data = JSON.parse(await f.text()); if (!data || typeof data !== 'object' || !('dur' in data)) throw 0;
        if (!(await confirmBox(t('c.importT'), t('c.importX'), t('c.importB')))) return;
        const fresh = merge(clone(DEF), data); fresh.timer.running = false; fresh.timer.endAt = null;
        removeEventListener('pagehide', saveNow); clearTimeout(svT);
        localStorage.setItem(KEY, JSON.stringify(fresh)); location.reload();
      } catch (err) { toast(t('t.badFile')); }
    };
    $('#wipe', el).onclick = async () => {
      if (!(await confirmBox(t('c.wipeT'), t('c.wipeX'), t('c.wipeB')))) return;
      removeEventListener('pagehide', saveNow); clearTimeout(svT);
      try { localStorage.removeItem(KEY); indexedDB.deleteDatabase('sokin'); } catch (e) {}
      location.reload();
    };
  }

  // ---------- wiring ----------
  $$('.modes button').forEach((b) => b.onclick = () => { if (b.dataset.mode !== T.mode) setMode(b.dataset.mode); });
  $('#tStart').onclick = toggle;
  $('#tReset').onclick = reset;
  $('#tSkip').onclick = skip;
  $('#curTask').onclick = () => openPanel('tasks');
  $('#greet').onclick = () => { if (cur !== 'settings') openPanel('settings'); setTimeout(() => $('#setName')?.focus(), 380); };
  $('#quote').onclick = () => pickQuote(true);
  $$('.dock button').forEach((b) => b.onclick = () => openPanel(b.dataset.panel));
  $('#btnSettings').onclick = () => openPanel('settings');
  $('#btnAcct').onclick = () => openPanel('account');
  $('#btnLang').onclick = cycleLang;
  $('#btnZen').onclick = () => zen();
  $('#zenExit').onclick = () => zen(false);
  $('#btnFull').onclick = fullscreen;
  $('#dClose').onclick = closePanel;
  $('#pMin').onclick = () => { S.music.min = !S.music.min; $('#player').classList.toggle('min', S.music.min); save(); };
  $('#pClose').onclick = () => { S.music.cur = null; save(); mountPlayer(); if (cur === 'music') renderPanel(); };
  // close the drawer when clicking empty space (desktop) or anywhere outside it (phone)
  document.addEventListener('click', (e) => {
    if (!cur || !e.target.isConnected) return;
    if (e.target.closest('.drawer,.dock,.player,.modal,.toast,.topbtns,#greet,#curTask')) return;
    const phone = matchMedia('(max-width:640px)').matches;
    if (phone || e.target.id === 'ui' || e.target.classList.contains('center')) closePanel();
  });

  addEventListener('keydown', (e) => {
    poke();
    if (e.target.closest && e.target.closest('input,textarea,select,[contenteditable]')) { if (e.key === 'Escape') e.target.blur(); return; }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (!$('#modal').hidden) { if (e.key === 'Escape') $('#mNo').click(); return; }
    const k = e.key.toLowerCase();
    if (e.code === 'Space') {
      if (e.target !== document.body && e.target.closest && e.target.closest('button,a,label,summary') && e.target.matches(':focus-visible')) return;
      e.preventDefault(); toggle();
    }
    else if (k === 'r') reset(); else if (k === 'n') skip(); else if (k === 'f') fullscreen(); else if (k === 'z') zen(); else if (k === 'l') cycleLang();
    else if (k === 't') openPanel('tasks'); else if (k === 's') openPanel('sounds'); else if (k === 'm') openPanel('music');
    else if (k === 'b') openPanel('scenes'); else if (k === 'g') openPanel('stats'); else if (k === 'e') { e.preventDefault(); openPanel('notes'); }
    else if (k === ',') openPanel('settings');
    else if (k === 'escape') { if (document.body.classList.contains('zen')) zen(false); else closePanel(); }
  });
  addEventListener('pointermove', poke, { passive: true });
  addEventListener('pointerdown', poke, { passive: true });

  // resume ambient sounds after reload on the first gesture (browsers block audio until then)
  const resumeSnd = () => {
    removeEventListener('pointerdown', resumeSnd, true); removeEventListener('keydown', resumeSnd, true);
    AU.unlock(); AU.setMaster(S.snd.master);
    for (const id of S.snd.on) AU.on(id, S.snd.vols[id]);
    ytVol(true);
  };
  addEventListener('pointerdown', resumeSnd, true); addEventListener('keydown', resumeSnd, true);

  // ---------- boot ----------
  SC.mount(cv);
  AU.setMaster(S.snd.master);
  applyStatic(); applyLook(); applyBg();
  if (T.running && Date.now() >= T.endAt) complete();
  if (T.left > durOf(T.mode) && !T.running) T.left = durOf(T.mode);
  armEnd();
  renderClock(); renderTimer(); renderDay(); renderCurTask(); pickQuote(); mountPlayer(); syncSoundDot();
  setInterval(tick, 250);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { tick(); renderClock(); AU.resumeAll(); } else if (me) pushNow(); });
  if (S.snd.on.length) setTimeout(() => toast(t('t.soundsResume')), 800);
  initCloud();
  if (SP.configured) SP.handleRedirect().then((r) => { if (r === 'ok') { toast(t('t.spOk')); openPanel('music'); } else if (r === 'denied') toast(t('t.spFail')); }, () => toast(t('t.spFail')));
  poke();

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !/^(localhost|127\.)/.test(location.hostname)) {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
