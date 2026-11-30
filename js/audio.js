/* Sokin — ambient sounds synthesised with the Web Audio API (no audio files, works offline). */
(function (g) {
  'use strict';
  let ctx = null, master = null, masterVol = 80;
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
  const src = (type) => { const s = ctx.createBufferSource(); s.buffer = noise(type); s.loop = true; s.start(0, Math.random() * 5); return s; };
  const filt = (type, f, q) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q != null) b.Q.value = q; return b; };
  const gain = (v) => { const n = ctx.createGain(); n.gain.value = v; return n; };
  const chain = (...n) => { for (let i = 0; i < n.length - 1; i++) n[i].connect(n[i + 1]); return n[n.length - 1]; };
  const lfo = (f, depth, param) => { const o = ctx.createOscillator(); o.frequency.value = f; const d = gain(depth); o.connect(d); d.connect(param); o.start(); return o; };
  function burst(out, t, vol, freq, dur, type, q) {
    const s = ctx.createBufferSource(); s.buffer = noise('white');
    const e = ctx.createGain();
    e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(vol, t + 0.002); e.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    chain(s, filt(type || 'bandpass', freq, q == null ? 1.2 : q), e, out);
    s.start(t, Math.random() * 5, dur + 0.03);
  }
  function every(h, min, max, fn, first) {
    const go = () => { if (h.dead) return; fn(); h.t = setTimeout(go, min + Math.random() * (max - min)); };
    h.t = setTimeout(go, first == null ? min : first);
  }

  const build = {
    rain(out, h) {
      const a = src('pink'), b = src('white'), c = src('brown');
      chain(a, filt('highpass', 500), filt('lowpass', 7500), gain(1.1), out);
      chain(b, filt('bandpass', 3500, 0.6), gain(0.16), out);
      chain(c, filt('lowpass', 400), gain(0.35), out);
      h.src.push(a, b, c);
      every(h, 120, 260, () => { const t = ctx.currentTime + 0.02; for (let i = 0; i < 4; i++) burst(out, t + Math.random() * 0.2, 0.03 + Math.random() * 0.07, 2500 + Math.random() * 4500, 0.012 + Math.random() * 0.02); }, 50);
    },
    thunder(out, h) {
      const a = src('brown'); chain(a, filt('lowpass', 160), gain(0.3), out); h.src.push(a);
      const roll = () => {
        const t = ctx.currentTime + 0.1, s = ctx.createBufferSource(); s.buffer = noise('brown');
        const e = ctx.createGain(), peak = 0.8 + Math.random() * 1;
        e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(peak, t + 0.08 + Math.random() * 0.35);
        e.gain.exponentialRampToValueAtTime(peak * 0.45, t + 1.3); e.gain.exponentialRampToValueAtTime(0.0001, t + 4 + Math.random() * 3);
        chain(s, filt('lowpass', 280 + Math.random() * 500), e, out); s.start(t, Math.random() * 3, 7.5);
      };
      every(h, 9000, 30000, roll, 2500);
    },
    wind(out, h) {
      const a = src('pink'), bp = filt('bandpass', 450, 0.7), ga = gain(0.9);
      chain(a, bp, ga, out);
      const b = src('white'), bp2 = filt('bandpass', 1600, 1.5);
      chain(b, bp2, gain(0.06), out);
      h.src.push(a, b); h.osc.push(lfo(0.07, 260, bp.frequency), lfo(0.11, 0.35, ga.gain), lfo(0.05, 500, bp2.frequency));
    },
    waves(out, h) {
      const a = src('pink'), lp = filt('lowpass', 700, 0.5), ga = gain(0.55);
      chain(a, lp, ga, out);
      const b = src('brown'); chain(b, filt('lowpass', 250), gain(0.4), out);
      h.src.push(a, b); h.osc.push(lfo(0.09, 0.5, ga.gain), lfo(0.09, 500, lp.frequency));
    },
    fire(out, h) {
      const a = src('brown'), ga = gain(0.7); chain(a, filt('lowpass', 380), ga, out);
      const b = src('white'); chain(b, filt('highpass', 3000), gain(0.02), out);
      h.src.push(a, b); h.osc.push(lfo(0.3, 0.15, ga.gain));
      every(h, 60, 420, () => { const t = ctx.currentTime + 0.02, n = 1 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) burst(out, t + Math.random() * 0.04, 0.12 + Math.random() * 0.45, 1500 + Math.random() * 4500, 0.005 + Math.random() * 0.02, 'highpass', 0.7); }, 100);
    },
    birds(out, h) {
      const a = src('pink'); chain(a, filt('highpass', 2500), gain(0.025), out); h.src.push(a);
      const chirp = (t, f0, f1, d, v, pan) => {
        const o = ctx.createOscillator(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d);
        const e = ctx.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(v, t + 0.01); e.gain.exponentialRampToValueAtTime(0.0001, t + d);
        if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; chain(o, e, p, out); } else chain(o, e, out);
        o.start(t); o.stop(t + d + 0.05);
      };
      every(h, 700, 4200, () => {
        const t = ctx.currentTime + 0.05, kind = Math.random(), pan = Math.random() * 1.6 - 0.8, base = 2200 + Math.random() * 2600, n = 2 + (Math.random() * 6 | 0), v = 0.05 + Math.random() * 0.12;
        for (let i = 0; i < n; i++) { const tt = t + i * (0.08 + Math.random() * 0.08); kind < 0.5 ? chirp(tt, base, base * 1.5, 0.06 + Math.random() * 0.05, v, pan) : chirp(tt, base * 1.3, base * 0.8, 0.09, v, pan); }
      }, 600);
    },
    stream(out, h) {
      const a = src('white'), bp = filt('bandpass', 1800, 0.5), ga = gain(0.22); chain(a, bp, ga, out);
      const b = src('pink'), gb = gain(0.5); chain(b, filt('lowpass', 900), gb, out);
      h.src.push(a, b); h.osc.push(lfo(0.9, 0.06, ga.gain), lfo(1.7, 300, bp.frequency), lfo(0.6, 0.12, gb.gain));
      every(h, 40, 180, () => burst(out, ctx.currentTime + 0.02, 0.03 + Math.random() * 0.06, 800 + Math.random() * 2500, 0.03 + Math.random() * 0.05, 'bandpass', 6), 100);
    },
    brown(out, h) { const a = src('brown'); chain(a, filt('lowpass', 900), gain(0.9), out); h.src.push(a); },
    white(out, h) { const a = src('white'); chain(a, filt('lowpass', 8000), gain(0.3), out); h.src.push(a); }
  };

  function on(id, vol) {
    if (!ensure() || !build[id]) return;
    if (active[id]) return setVol(id, vol);
    const out = ctx.createGain(); out.gain.value = 0; out.connect(master);
    const h = { out, src: [], osc: [], t: 0, dead: false };
    build[id](out, h);
    out.gain.linearRampToValueAtTime(v2g(vol), ctx.currentTime + 0.6);
    active[id] = h;
  }
  function off(id) {
    const h = active[id]; if (!h) return;
    delete active[id]; h.dead = true; clearTimeout(h.t);
    const t = ctx.currentTime;
    h.out.gain.cancelScheduledValues(t); h.out.gain.setValueAtTime(h.out.gain.value, t); h.out.gain.linearRampToValueAtTime(0, t + 0.5);
    setTimeout(() => { h.src.concat(h.osc).forEach((s) => { try { s.stop(); } catch (e) {} }); h.out.disconnect(); }, 700);
  }
  function setVol(id, v) { const h = active[id]; if (!h) return; const t = ctx.currentTime; h.out.gain.cancelScheduledValues(t); h.out.gain.setTargetAtTime(v2g(v), t, 0.08); }
  function setMaster(v) { masterVol = v; if (master) master.gain.setTargetAtTime(v2g(v), ctx.currentTime, 0.05); }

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
    list: [
      { id: 'rain', name: "Yomg'ir", icon: 'rain' },
      { id: 'thunder', name: 'Momaqaldiroq', icon: 'thunder' },
      { id: 'wind', name: 'Shamol', icon: 'wind' },
      { id: 'waves', name: "To'lqin", icon: 'waves' },
      { id: 'fire', name: 'Gulxan', icon: 'fire' },
      { id: 'birds', name: 'Qushlar', icon: 'bird' },
      { id: 'stream', name: 'Soy', icon: 'drops' },
      { id: 'brown', name: 'Jigarrang shovqin', icon: 'wave' },
      { id: 'white', name: 'Oq shovqin', icon: 'sound' }
    ],
    unlock: ensure, on, off, setVol, setMaster, chime,
    isOn: (id) => !!active[id],
    anyOn: () => Object.keys(active).length > 0
  };
})(window);
