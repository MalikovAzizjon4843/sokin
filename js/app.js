/* Sokin — app logic. All data lives in this browser (localStorage + IndexedDB). */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SC = window.SokinScenes, AU = window.SokinAudio, MU = window.SokinMusic, I = window.SokinI18n;
  const t = I.t;
  const KEY = 'sokin:v1';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const uid = () => Math.random().toString(36).slice(2, 10);
  const pad = (n) => String(n).padStart(2, '0');
  const dkey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const ACCENTS = ['#ffb38a', '#7fe0c2', '#8ccaff', '#c9b0ff', '#ff9ab3', '#ffe08a', '#eeeeee'];
  const SAFE_EMBED = /^https:\/\/(open\.spotify\.com\/embed\/|www\.youtube\.com\/embed\/|music\.yandex\.[a-z.]+\/iframe)/;
  const MIXES = [
    { rain: 65, thunder: 40 }, { waves: 65, wind: 30, birds: 22 }, { fire: 70, wind: 25 }, { birds: 55, stream: 45, wind: 18 }, { brown: 55 }
  ];
  const MPRE = [
    { name: 'Lofi Girl — lofi hip hop radio', url: 'https://www.youtube.com/watch?v=jfKfPfyJRdk' },
    { name: 'Lofi Girl — synthwave radio', url: 'https://www.youtube.com/watch?v=4xDzrJKXOOY' },
    { name: 'Lofi Beats', url: 'https://open.spotify.com/playlist/37i9dQZF1DWWQRwui0ExPn' },
    { name: 'Deep Focus', url: 'https://open.spotify.com/playlist/37i9dQZF1DWZeKCadgRdKQ' },
    { name: 'Peaceful Piano', url: 'https://open.spotify.com/playlist/37i9dQZF1DX4sWSpwq3LiO' }
  ];
  const YTBG = ['https://www.youtube.com/watch?v=jfKfPfyJRdk', 'https://www.youtube.com/watch?v=4xDzrJKXOOY'];

  const DEF = {
    lang: '', name: '', h24: true, accent: ACCENTS[0],
    dur: { focus: 25, short: 5, long: 15 }, longEvery: 4, autoBreak: true, autoFocus: false,
    bell: 'bell', bellVol: 70, notify: false, goal: 4,
    dim: 22, blur: 0, anim: !reduce, showQuote: true, autoHide: true,
    bg: { type: 'scene', id: 'rain', yt: '', url: '', file: '' },
    snd: { master: 80, vols: { rain: 60, thunder: 45, wind: 40, waves: 55, fire: 55, birds: 45, stream: 50, brown: 50, white: 30 }, on: [] },
    music: { cur: null, saved: [], min: false },
    tasks: [], active: null, est: 1,
    notes: '',
    log: [], done: [],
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
  const save = () => { clearTimeout(svT); svT = setTimeout(saveNow, 250); };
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
  async function applyBg() {
    const b = S.bg;
    if (b.type !== 'yt') { bgYt.replaceChildren(); bgYt.dataset.src = ''; }
    if (b.type !== 'file') { bgVid.pause(); bgVid.removeAttribute('src'); bgVid.load(); }
    if (b.type === 'scene') { showBg(cv); SC.set(b.id); SC.animate(S.anim); return; }
    SC.stop();
    if (b.type === 'yt') {
      const src = MU.youtubeBg(b.yt);
      if (!src) { b.type = 'scene'; return applyBg(); }
      showBg(bgYt);
      if (bgYt.dataset.src !== src) {
        const f = document.createElement('iframe');
        f.src = src; f.allow = 'autoplay; encrypted-media'; f.tabIndex = -1; f.title = 'YouTube';
        bgYt.replaceChildren(f); bgYt.dataset.src = src;
      }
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
  const PANELS = { tasks: panelTasks, sounds: panelSounds, music: panelMusic, scenes: panelScenes, stats: panelStats, notes: panelNotes, settings: panelSettings };
  function openPanel(p) {
    if (cur === p) return closePanel();
    cur = p; $('#dTitle').textContent = t('panel.' + p);
    renderPanel(); dBody.scrollTop = 0;
    drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false'); document.body.classList.add('dopen');
    $$('.dock button').forEach((b) => { const on = b.dataset.panel === p; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $('#btnSettings').classList.toggle('on', p === 'settings');
    poke();
  }
  function closePanel() {
    if (!cur) return;
    const ae = document.activeElement; if (ae && ae.closest && ae.closest('.dock,.drawer')) ae.blur();
    cur = null; drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); document.body.classList.remove('dopen'); $('#btnSettings').classList.remove('on');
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
  function panelSounds(el) {
    el.innerHTML = `
      <div class="sec"><div class="row"><span class="lbl" style="flex:none;width:120px">${esc(t('snd.master'))}</span><input type="range" id="masterVol" min="0" max="100" value="${S.snd.master}" aria-label="${esc(t('snd.master'))}"></div></div>
      <div class="sec"><h3>${esc(t('snd.mixes'))}</h3><div class="chips">${MIXES.map((m, i) => `<button type="button" class="chip" data-mix="${i}">${esc(t('mix.' + i))}</button>`).join('')}<button type="button" class="chip" data-mix="off">${esc(t('snd.allOff'))}</button></div></div>
      <div class="sec"><h3>${esc(t('snd.title'))}</h3><div class="sgrid">${AU.list.map((s) => { const n = t('sound.' + s.id), on = S.snd.on.includes(s.id); return `
        <div class="stile${on ? ' on' : ''}" data-id="${s.id}">
          <button class="tog" type="button" aria-pressed="${on}"><svg><use href="#i-${s.icon}"/></svg><span>${esc(n)}</span></button>
          <input type="range" min="0" max="100" value="${S.snd.vols[s.id]}" aria-label="${esc(t('snd.vol', { n }))}">
        </div>`; }).join('')}</div></div>
      <p class="hint">${esc(t('snd.hint'))}</p>`;
    const mv = $('#masterVol', el); setP(mv);
    mv.oninput = () => { S.snd.master = +mv.value; AU.setMaster(S.snd.master); setP(mv); save(); };
    $$('.stile', el).forEach((tile) => {
      const id = tile.dataset.id, r = tile.querySelector('input'); setP(r);
      tile.querySelector('.tog').onclick = () => { const on = !S.snd.on.includes(id); sndSet(id, on); tile.classList.toggle('on', on); tile.querySelector('.tog').setAttribute('aria-pressed', on); };
      r.oninput = () => { S.snd.vols[id] = +r.value; setP(r); if (S.snd.on.includes(id)) AU.setVol(id, +r.value); else { sndSet(id, true); tile.classList.add('on'); } save(); };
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
      ${c ? `<div class="sec"><h3>${esc(t('mus.now'))}</h3><form class="addtask" id="saveForm"><input class="inp" id="saveName" value="${esc(c.name || (cr && !cr.err ? musicLabel(cr) : ''))}" maxlength="60" aria-label="${esc(t('mus.name'))}"><button class="btn ghost" type="submit"><svg><use href="#i-bookmark"/></svg>${esc(t('mus.save'))}</button></form></div>` : ''}
      <div class="sec"><h3>${esc(t('mus.saved'))}</h3>${S.music.saved.length ? `<ul class="mlist">${S.music.saved.map((m, i) => row(m, i, true)).join('')}</ul>` : `<p class="hint" style="margin:0">${esc(t('mus.savedEmpty'))}</p>`}</div>
      <div class="sec"><h3>${esc(t('mus.presets'))}</h3><ul class="mlist">${MPRE.map((m, i) => row(m, i, false)).join('')}</ul></div>
      <p class="hint">${t('mus.footHtml')}</p>`;
    $('#musForm', el).onsubmit = (e) => { e.preventDefault(); const err = playUrl($('#musIn').value); $('#musErr').textContent = err || ''; if (!err) renderPanel(); };
    const sf = $('#saveForm', el);
    if (sf) sf.onsubmit = (e) => {
      e.preventDefault(); const name = $('#saveName').value.trim() || $('#pTitle').textContent;
      if (S.music.saved.some((m) => m.url === S.music.cur.url)) { toast(t('t.alreadySaved')); return; }
      S.music.saved.unshift({ name, url: S.music.cur.url }); S.music.cur.name = name; save(); mountPlayer(); renderPanel(); toast(t('t.saved'));
    };
    el.onclick = (e) => {
      const p = e.target.closest('[data-p]'), s = e.target.closest('[data-s]'), d = e.target.closest('[data-del]');
      if (p) { const m = MPRE[+p.dataset.p]; playUrl(m.url, m.name); renderPanel(); }
      else if (s) { const m = S.music.saved[+s.dataset.s]; playUrl(m.url, m.name); renderPanel(); }
      else if (d) { const i = +d.dataset.del, m = S.music.saved.splice(i, 1)[0]; save(); renderPanel(); toast(t('t.deleted'), t('undo'), () => { S.music.saved.splice(i, 0, m); save(); if (cur === 'music') renderPanel(); }); }
    };
  }

  // scenes
  const thumbs = {};
  let bgTab = null;
  function panelScenes(el) {
    if (!bgTab) bgTab = S.bg.type === 'yt' ? 'yt' : (S.bg.type === 'scene' ? 'scene' : 'own');
    const tab = (id, k) => `<button type="button" class="chip${bgTab === id ? ' on' : ''}" data-tab="${id}" aria-pressed="${bgTab === id}">${esc(t(k))}</button>`;
    el.innerHTML = `
      <div class="sec"><div class="chips" id="bgTabs">${tab('scene', 'bg.anim')}${tab('yt', 'bg.yt')}${tab('own', 'bg.own')}</div></div>
      <div id="bgPane"></div>
      <div class="sec"><h3>${esc(t('bg.look'))}</h3>
        <div class="row"><span class="lbl" style="flex:none;width:140px">${esc(t('bg.dim'))}</span><input type="range" id="dimR" min="0" max="80" value="${S.dim}" aria-label="${esc(t('bg.dim'))}"></div>
        <div class="row"><span class="lbl" style="flex:none;width:140px">${esc(t('bg.blur'))}</span><input type="range" id="blurR" min="0" max="24" value="${S.blur}" aria-label="${esc(t('bg.blur'))}"></div>
        <div class="row sp"><span class="lbl">${esc(t('bg.animate'))}</span><label class="sw"><input type="checkbox" id="animC" ${S.anim ? 'checked' : ''} aria-label="${esc(t('bg.animate'))}"><i></i></label></div>
      </div>`;
    $$('#bgTabs .chip', el).forEach((b) => b.onclick = () => { bgTab = b.dataset.tab; renderPanel(); });
    const dimR = $('#dimR', el), blurR = $('#blurR', el); setP(dimR); setP(blurR);
    dimR.oninput = () => { S.dim = +dimR.value; setP(dimR); applyLook(); save(); };
    blurR.oninput = () => { S.blur = +blurR.value; setP(blurR); applyLook(); save(); };
    $('#animC', el).onchange = (e) => { S.anim = e.target.checked; SC.animate(S.anim); save(); };
    const pane = $('#bgPane', el);
    if (bgTab === 'scene') {
      pane.innerHTML = `<div class="sec"><div class="scgrid">${SC.list.map((s) => { const on = S.bg.type === 'scene' && S.bg.id === s.id; return `<button type="button" class="sc${on ? ' on' : ''}" data-sc="${s.id}" aria-pressed="${on}">${thumbs[s.id] ? `<img alt="" src="${thumbs[s.id]}">` : '<canvas></canvas>'}<span>${esc(t('scene.' + s.id))}</span></button>`; }).join('')}</div>
        <p class="hint">${esc(t('bg.sceneHint'))}</p></div>`;
      const todo = $$('.sc', pane).filter((b) => b.querySelector('canvas'));
      const next = () => { const b = todo.shift(); if (!b || !b.isConnected) return; const c = b.querySelector('canvas'); SC.thumb(b.dataset.sc, c); try { thumbs[b.dataset.sc] = c.toDataURL('image/jpeg', 0.82); } catch (e) {} requestAnimationFrame(next); };
      requestAnimationFrame(next);
      pane.onclick = (e) => { const b = e.target.closest('[data-sc]'); if (!b) return; S.bg = { ...S.bg, type: 'scene', id: b.dataset.sc }; save(); applyBg(); $$('.sc', pane).forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); };
    } else if (bgTab === 'yt') {
      pane.innerHTML = `<div class="sec">
        <form class="addtask" id="ytForm"><input class="inp" id="ytIn" placeholder="https://www.youtube.com/watch?v=…" value="${esc(S.bg.yt)}" autocomplete="off" aria-label="${esc(t('bg.ytAria'))}"><button class="btn" type="submit">${esc(t('bg.set'))}</button></form>
        <div class="err" id="ytErr" role="alert"></div>
        <p class="hint" style="margin-top:2px">${t('bg.ytHintHtml')}</p></div>
        <div class="sec"><h3>${esc(t('bg.quick'))}</h3><ul class="mlist">${YTBG.map((u, i) => `<li class="mi"><i class="c-youtube"></i><button type="button" class="go" data-yb="${i}">${esc(t('bg.yt' + i))}<small>${esc(t('bg.live'))}</small></button><button class="ib sm" type="button" data-yb="${i}" aria-label="${esc(t('bg.set'))}"><svg><use href="#i-play"/></svg></button></li>`).join('')}</ul></div>`;
      const setYt = (url) => { if (!MU.youtubeBg(url)) { $('#ytErr').textContent = t('err.ytVideo'); return; } $('#ytErr').textContent = ''; S.bg = { ...S.bg, type: 'yt', yt: url.trim() }; save(); applyBg(); toast(t('t.bgChanged')); };
      $('#ytForm', pane).onsubmit = (e) => { e.preventDefault(); setYt($('#ytIn').value); };
      pane.onclick = (e) => { const b = e.target.closest('[data-yb]'); if (b) { const u = YTBG[+b.dataset.yb]; $('#ytIn').value = u; setYt(u); } };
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
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { tick(); renderClock(); } });
  if (S.snd.on.length) setTimeout(() => toast(t('t.soundsResume')), 800);
  poke();

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !/^(localhost|127\.)/.test(location.hostname)) {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
