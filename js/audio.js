/* Sokin — ambient sound engine.
   Recorded sounds stream from /sounds (HTMLAudio → Web Audio gain, so volume also works on iOS);
   noise and binaural beats are synthesised live. */
(function (g) {
  'use strict';
  let ctx = null, master = null, masterVol = 80, onState = () => {};
  const bufs = {}, active = {};
  const v2g = (v) => Math.pow(Math.max(0, Math.min(100, v)) / 100, 2);

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = v2g(masterVol); master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  function noise(type) {
    if (bufs[type]) return bufs[type];
    const len = ctx.sampleRate * 6, b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        if (type === 'white') d[i] = w * 0.5;
        else if (type === 'pink') {
          b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
          b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
          d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
        } else { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      }
      const drift = d[len - 1] - d[0];
      for (let i = 0; i < len; i++) d[i] -= drift * (i / (len - 1));
    }
    return (bufs[type] = b);
  }
  const gain = (v) => { const n = ctx.createGain(); n.gain.value = v; return n; };
  const filt = (type, f) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; return b; };

  function noiseSrc(type, out, h) {
    const s = ctx.createBufferSource(); s.buffer = noise(type); s.loop = true; s.start(0, Math.random() * 5);
    const lvl = { white: 0.3, pink: 0.8, brown: 0.9 }[type];
    s.connect(filt('lowpass', type === 'white' ? 8000 : 1200)).connect(gain(lvl)).connect(out);
    h.nodes.push(s);
  }
  function binaural(beat, out, h) {
    const base = 200;
    [[-1, base], [1, base + beat]].forEach(([pan, f]) => {
      const o = ctx.createOscillator(); o.frequency.value = f;
      const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      const gg = gain(0.18);
      if (p) { p.pan.value = pan; o.connect(gg).connect(p).connect(out); } else o.connect(gg).connect(out);
      o.start(); h.nodes.push(o);
    });
  }

  let catalog = {};
  function setCatalog(list) { catalog = {}; for (const s of list) catalog[s.id] = s; }

  function on(id, vol) {
    if (!ensure()) return;
    const meta = catalog[id]; if (!meta) return;
    if (active[id]) return setVol(id, vol);
    const out = ctx.createGain(); out.gain.value = 0; out.connect(master);
    const h = { out, nodes: [], audio: null };
    active[id] = h;
    if (meta.file) {
      const a = new Audio(); a.src = meta.file; a.loop = true; a.preload = 'auto';
      h.audio = a;
      try { ctx.createMediaElementSource(a).connect(out); } catch (e) { h.direct = true; a.volume = v2g(vol); }
      onState(id, 'loading');
      a.addEventListener('playing', () => onState(id, 'on'));
      a.addEventListener('error', () => { onState(id, 'error'); });
      a.play().catch(() => onState(id, 'blocked'));
    } else {
      if (id === 'theta') binaural(6, out, h); else if (id === 'alpha') binaural(10, out, h); else if (id === 'delta') binaural(2.5, out, h);
      else noiseSrc(id, out, h);
      onState(id, 'on');
    }
    out.gain.linearRampToValueAtTime(v2g(vol), ctx.currentTime + 0.8);
  }
  function off(id) {
    const h = active[id]; if (!h) return;
    delete active[id];
    const t = ctx.currentTime;
    h.out.gain.cancelScheduledValues(t); h.out.gain.setValueAtTime(h.out.gain.value, t); h.out.gain.linearRampToValueAtTime(0, t + 0.5);
    setTimeout(() => {
      h.nodes.forEach((n) => { try { n.stop(); } catch (e) {} });
      if (h.audio) { h.audio.pause(); h.audio.removeAttribute('src'); h.audio.load(); }
      h.out.disconnect();
    }, 650);
    onState(id, 'off');
  }
  function setVol(id, v) { const h = active[id]; if (!h) return; const t = ctx.currentTime; h.out.gain.cancelScheduledValues(t); h.out.gain.setTargetAtTime(v2g(v), t, 0.08); if (h.direct) h.audio.volume = v2g(v); }
  function setMaster(v) { masterVol = v; if (master) master.gain.setTargetAtTime(v2g(v), ctx.currentTime, 0.05); }
  function resumeAll() { for (const h of Object.values(active)) if (h.audio && h.audio.paused) h.audio.play().catch(() => {}); }

  function chime(kind, vol) {
    if (kind === 'none' || !ensure()) return;
    const t = ctx.currentTime + 0.05, out = gain(v2g(vol) * 0.55); out.connect(ctx.destination);
    const tone = (t0, f, partials, decay, type) => partials.forEach(([m, a]) => {
      const o = ctx.createOscillator(); o.type = type || 'sine'; o.frequency.value = f * m;
      const e = ctx.createGain(); e.gain.setValueAtTime(0.0001, t0); e.gain.exponentialRampToValueAtTime(a, t0 + 0.01); e.gain.exponentialRampToValueAtTime(0.0001, t0 + decay / Math.max(1, m * 0.5));
      o.connect(e); e.connect(out); o.start(t0); o.stop(t0 + decay + 0.1);
    });
    const bell = [[1, 1], [2.76, 0.4], [5.4, 0.2], [8.93, 0.1]];
    if (kind === 'bell') { tone(t, 880, bell, 2.4); tone(t + 0.35, 1108.7, bell, 2.4); tone(t + 0.7, 1318.5, bell, 2.8); }
    else if (kind === 'soft') { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(t + i * 0.2, f, [[1, 0.7], [4, 0.08]], 1.3, 'triangle')); }
    else if (kind === 'gong') { tone(t, 174.6, [[1, 1], [2.1, 0.5], [3.3, 0.3], [4.7, 0.15]], 5); tone(t + 2.2, 174.6, [[1, 0.7], [2.1, 0.35], [3.3, 0.2]], 4); }
  }

  g.SokinAudio = {
    setCatalog, onState: (fn) => { onState = fn; },
    unlock: ensure, on, off, setVol, setMaster, chime, resumeAll,
    isOn: (id) => !!active[id]
  };
})(window);
