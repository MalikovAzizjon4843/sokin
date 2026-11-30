/* Sokin — procedural animated scenes (canvas). No external files needed. */
(function (g) {
  'use strict';
  const TAU = Math.PI * 2;
  const rng = (seed) => { let s = (seed >>> 0) % 2147483647 || 1; return () => (s = s * 16807 % 2147483647) / 2147483647; };
  const vgrad = (c, y0, y1, stops) => { const gr = c.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, col]) => gr.addColorStop(o, col)); return gr; };
  const fit = (W, H) => Math.max(0.35, Math.min(2.2, (W * H) / (1440 * 900)));

  function glow(c, x, y, r, col, a) {
    const gr = c.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, col); gr.addColorStop(1, col.replace(/,\s*[\d.]+\)$/, ',0)'));
    c.globalAlpha = a == null ? 1 : a; c.fillStyle = gr;
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.globalAlpha = 1;
  }
  function ridge(c, W, H, o) {
    const r = rng(o.seed), ph = [r() * TAU, r() * TAU, r() * TAU, r() * TAU], p = o.peaks || 3, jag = o.jag == null ? 1 : o.jag;
    c.beginPath(); c.moveTo(0, H);
    const n = Math.ceil(W / 4);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const h = Math.sin(t * p * 1.3 + ph[0]) * 0.55 + Math.sin(t * p * 2.9 + ph[1]) * 0.28 +
        Math.abs(Math.sin(t * p * 7.1 + ph[2])) * 0.18 * jag + Math.sin(t * p * 17 + ph[3]) * 0.05 * jag;
      c.lineTo(t * W, o.base - h * o.amp);
    }
    c.lineTo(W, H); c.closePath(); c.fillStyle = o.fill; c.fill();
  }
  function pine(c, x, y, h) {
    const w = h * 0.38;
    c.beginPath();
    for (let k = 0; k < 4; k++) {
      const ty = y - h + k * h * 0.2, bw = w * (0.45 + k * 0.22);
      c.moveTo(x, ty); c.lineTo(x - bw / 2, ty + h * 0.36); c.lineTo(x + bw / 2, ty + h * 0.36);
    }
    c.rect(x - h * 0.025, y - h * 0.1, h * 0.05, h * 0.12);
    c.fill();
  }
  function treeline(c, W, H, base, minH, maxH, gap, seed, col) {
    const r = rng(seed); c.fillStyle = col;
    for (let x = -30; x < W + 30; x += gap * (0.5 + r())) pine(c, x, base + r() * 8, minH + r() * (maxH - minH));
    c.fillRect(0, base + 4, W, H - base);
  }
  function stars(c, W, H, n, maxY, seed, a) {
    const r = rng(seed); c.fillStyle = '#fff';
    for (let i = 0; i < n; i++) {
      c.globalAlpha = (0.15 + r() * 0.6) * (a || 1);
      const s = r() < 0.92 ? 0.9 : 1.6;
      c.fillRect(r() * W, r() * maxY, s, s);
    }
    c.globalAlpha = 1;
  }
  function sprite(size, inner, mid) {
    const cv = document.createElement('canvas'); cv.width = cv.height = size;
    const c = cv.getContext('2d'), h = size / 2, gr = c.createRadialGradient(h, h, 0, h, h, h);
    gr.addColorStop(0, inner); gr.addColorStop(0.25, mid); gr.addColorStop(1, mid.replace(/,\s*[\d.]+\)$/, ',0)'));
    c.fillStyle = gr; c.fillRect(0, 0, size, size); return cv;
  }

  const scenes = [
    { // 1 — rainy city window
      id: 'rain', name: "Yomg'irli shahar",
      paint(c, W, H) {
        c.fillStyle = vgrad(c, 0, H, [[0, '#060a17'], [0.55, '#111a33'], [1, '#2b2442']]); c.fillRect(0, 0, W, H);
        glow(c, W * 0.5, H * 1.05, Math.max(W, H) * 0.7, 'rgba(255,140,90,.22)');
        const r = rng(7), u = Math.max(0.6, W / 1440);
        const city = (minH, maxH, col, lit, win, seed) => {
          const rr = rng(seed); let x = -10;
          while (x < W) {
            const w = (40 + rr() * 90) * u, h = H * (minH + rr() * (maxH - minH)), y = H - h;
            c.fillStyle = col; c.fillRect(x, y, w, h);
            for (let wy = y + 10 * u; wy < H - 8; wy += win * 2.2) for (let wx = x + 6 * u; wx < x + w - win; wx += win * 1.9) {
              if (rr() < lit) { c.fillStyle = rr() < 0.8 ? `rgba(255,${190 + rr() * 50 | 0},120,${0.22 + rr() * 0.4})` : `rgba(140,200,255,${0.18 + rr() * 0.3})`; c.fillRect(wx, wy, win, win * 1.3); }
            }
            x += w + rr() * 8 * u;
          }
        };
        city(0.2, 0.45, '#161b31', 0.14, 3.2 * u, 3);
        c.fillStyle = 'rgba(30,26,52,.35)'; c.fillRect(0, 0, W, H);
        city(0.22, 0.6, '#0a0d1a', 0.09, 4.5 * u, 11);
        for (let i = 0; i < 46; i++) {
          const cols = ['rgba(255,170,90,.9)', 'rgba(255,90,110,.8)', 'rgba(110,200,255,.8)', 'rgba(255,220,150,.9)'];
          glow(c, r() * W, H * (0.45 + r() * 0.55), (12 + r() * 46) * u, cols[i % 4], 0.12 + r() * 0.16);
        }
      },
      init(W, H, S) {
        const n = Math.round(420 * fit(W, H));
        S.drops = Array.from({ length: n }, () => ({ x: Math.random() * W * 1.2 - W * 0.1, y: Math.random() * H, l: 14 + Math.random() * 26, v: 850 + Math.random() * 650, n: Math.random() < 0.22 }));
        S.flash = 0; S.next = 12 + Math.random() * 20;
      },
      anim(c, W, H, t, dt, S) {
        for (const pass of [false, true]) {
          c.strokeStyle = pass ? 'rgba(205,215,255,.38)' : 'rgba(180,195,255,.2)'; c.lineWidth = pass ? 1.4 : 0.9;
          c.beginPath();
          for (const d of S.drops) {
            if (d.n !== pass) continue;
            d.y += d.v * dt; d.x += d.v * dt * 0.1;
            if (d.y - d.l > H) { d.y = -Math.random() * 60; d.x = Math.random() * W * 1.2 - W * 0.15; }
            c.moveTo(d.x, d.y); c.lineTo(d.x - d.l * 0.1, d.y - d.l);
          }
          c.stroke();
        }
        if (t > S.next) { S.flash = 1; S.next = t + 18 + Math.random() * 30; }
        if (S.flash > 0) { c.fillStyle = `rgba(200,210,255,${S.flash * 0.16})`; c.fillRect(0, 0, W, H); S.flash -= dt * 2.2; }
      }
    },
    { // 2 — starry mountains
      id: 'stars', name: 'Yulduzli tun',
      paint(c, W, H) {
        c.fillStyle = vgrad(c, 0, H, [[0, '#03050d'], [0.5, '#0a1230'], [0.8, '#1c2552'], [1, '#2e3566']]); c.fillRect(0, 0, W, H);
        const r = rng(5);
        for (let i = 0; i < 7; i++) { const u = r(); glow(c, W * (0.15 + u * 0.75), H * (0.95 - u * 0.95), H * 0.25, 'rgba(150,120,255,.10)'); }
        c.fillStyle = '#fff';
        for (let i = 0; i < 1600; i++) {
          const u = r(), off = (r() + r() + r() - 1.5) * H * 0.12;
          const x = W * (0.1 + u * 0.8) + off * 0.6, y = H * (0.9 - u * 0.95) + off;
          c.globalAlpha = 0.12 + r() * 0.45; c.fillRect(x, y, 0.9, 0.9);
        }
        c.globalAlpha = 1;
        stars(c, W, H, 550, H * 0.75, 9);
        ridge(c, W, H, { base: H * 0.74, amp: H * 0.13, seed: 21, fill: '#1b2048', peaks: 2.4 });
        ridge(c, W, H, { base: H * 0.82, amp: H * 0.1, seed: 4, fill: '#12152f', peaks: 3 });
        ridge(c, W, H, { base: H * 0.92, amp: H * 0.07, seed: 8, fill: '#07091a', peaks: 4 });
      },
      init(W, H, S) {
        S.tw = Array.from({ length: 140 }, () => ({ x: Math.random() * W, y: Math.random() * H * 0.55, r: 0.6 + Math.random() * 1.3, p: Math.random() * TAU, s: 0.6 + Math.random() * 2 }));
        S.shoot = null; S.next = 3 + Math.random() * 5;
      },
      anim(c, W, H, t, dt, S) {
        c.fillStyle = '#fff';
        for (const s of S.tw) { c.globalAlpha = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * s.s + s.p)); c.beginPath(); c.arc(s.x, s.y, s.r, 0, TAU); c.fill(); }
        c.globalAlpha = 1;
        if (!S.shoot && t > S.next) {
          const a = 0.35 + Math.random() * 0.4;
          S.shoot = { x: W * (0.15 + Math.random() * 0.6), y: H * (0.05 + Math.random() * 0.25), vx: Math.cos(a) * 900, vy: Math.sin(a) * 900, life: 0 };
        }
        const s = S.shoot;
        if (s) {
          s.life += dt; s.x += s.vx * dt; s.y += s.vy * dt;
          const k = Math.min(1, s.life * 4) * Math.max(0, 1 - s.life / 0.9);
          const gr = c.createLinearGradient(s.x, s.y, s.x - s.vx * 0.12, s.y - s.vy * 0.12);
          gr.addColorStop(0, `rgba(255,255,255,${0.9 * k})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
          c.strokeStyle = gr; c.lineWidth = 1.6; c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x - s.vx * 0.12, s.y - s.vy * 0.12); c.stroke();
          if (s.life > 0.9) { S.shoot = null; S.next = t + 5 + Math.random() * 9; }
        }
      }
    },
    { // 3 — snowy peaks
      id: 'snow', name: "Qorli tog'",
      paint(c, W, H) {
        c.fillStyle = vgrad(c, 0, H, [[0, '#132036'], [0.45, '#2c4266'], [0.8, '#6f87a8'], [1, '#a9b9cc']]); c.fillRect(0, 0, W, H);
        const mx = W * 0.76, my = H * 0.2, mr = H * 0.042;
        glow(c, mx, my, mr * 7, 'rgba(235,240,255,.28)');
        c.fillStyle = '#f4f2ea'; c.beginPath(); c.arc(mx, my, mr, 0, TAU); c.fill();
        stars(c, W, H, 160, H * 0.4, 3, 0.7);
        ridge(c, W, H, { base: H * 0.64, amp: H * 0.22, seed: 31, peaks: 2, fill: vgrad(c, H * 0.4, H * 0.75, [[0, '#e7edf5'], [1, '#7f95b2']]) });
        ridge(c, W, H, { base: H * 0.74, amp: H * 0.14, seed: 12, peaks: 3, fill: vgrad(c, H * 0.58, H * 0.85, [[0, '#cfd9e6'], [1, '#5d7291']]) });
        treeline(c, W, H, H * 0.85, H * 0.05, H * 0.12, 26, 17, '#22334a');
        ridge(c, W, H, { base: H * 0.93, amp: H * 0.045, seed: 2, peaks: 1.6, jag: 0.2, fill: vgrad(c, H * 0.86, H, [[0, '#eef3f8'], [1, '#b5c4d6']]) });
      },
      init(W, H, S) {
        S.f = Array.from({ length: Math.round(280 * fit(W, H)) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 0.8 + Math.random() * 2.4, v: 18 + Math.random() * 55, p: Math.random() * TAU, sw: 10 + Math.random() * 30 }));
      },
      anim(c, W, H, t, dt, S) {
        c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath();
        for (const f of S.f) {
          f.y += f.v * dt * (0.6 + f.r / 3); f.x += (Math.sin(t * 0.7 + f.p) * f.sw + 12) * dt;
          if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; }
          if (f.x > W + 4) f.x = -4;
          c.moveTo(f.x + f.r, f.y); c.arc(f.x, f.y, f.r, 0, TAU);
        }
        c.fill();
      }
    },
    { // 4 — sunset hills
      id: 'sunset', name: 'Shafaq',
      paint(c, W, H, S) {
        c.fillStyle = vgrad(c, 0, H, [[0, '#231540'], [0.3, '#5a2c6e'], [0.55, '#c2507a'], [0.72, '#f08a5d'], [0.84, '#ffcf8f']]); c.fillRect(0, 0, W, H);
        const sx = W * 0.74, sy = H * 0.76, sr = H * 0.075;
        glow(c, sx, sy, sr * 6, 'rgba(255,170,110,.55)');
        c.fillStyle = '#ffe3aa'; c.beginPath(); c.arc(sx, sy, sr, 0, TAU); c.fill();
        ridge(c, W, H, { base: H * 0.77, amp: H * 0.05, seed: 40, peaks: 2, jag: 0.3, fill: '#a3466e' });
        ridge(c, W, H, { base: H * 0.83, amp: H * 0.06, seed: 41, peaks: 2.5, jag: 0.3, fill: '#702d60' });
        ridge(c, W, H, { base: H * 0.9, amp: H * 0.06, seed: 42, peaks: 3, jag: 0.3, fill: '#421b4a' });
        ridge(c, W, H, { base: H * 0.97, amp: H * 0.05, seed: 43, peaks: 2, jag: 0.3, fill: '#210e2b' });
        S.cloud = (() => {
          const cv = document.createElement('canvas'); cv.width = 420; cv.height = 140; const x = cv.getContext('2d');
          const r = rng(77);
          for (let i = 0; i < 14; i++) glow(x, 70 + r() * 280, 74 + (r() - 0.5) * 30, 30 + r() * 36, 'rgba(255,205,190,.42)');
          return cv;
        })();
      },
      init(W, H, S) {
        S.cl = Array.from({ length: 7 }, (_, i) => ({ x: Math.random() * W, y: H * (0.06 + Math.random() * 0.3), s: 0.6 + Math.random() * 1.3, v: 4 + Math.random() * 8 }));
        S.flock = null; S.next = 4;
      },
      anim(c, W, H, t, dt, S) {
        for (const k of S.cl) {
          k.x += k.v * dt; if (k.x > W + 50) k.x = -420 * k.s;
          c.globalAlpha = 0.5; c.drawImage(S.cloud, k.x, k.y, 420 * k.s, 140 * k.s);
        }
        c.globalAlpha = 1;
        if (!S.flock && t > S.next) S.flock = { x: -80, y: H * (0.25 + Math.random() * 0.2), b: Array.from({ length: 5 + (Math.random() * 4 | 0) }, (_, i) => ({ dx: -i * 22 + Math.random() * 10, dy: (i % 2 ? 1 : -1) * i * 9, p: Math.random() * TAU })) };
        const f = S.flock;
        if (f) {
          f.x += 55 * dt; f.y -= 4 * dt;
          c.strokeStyle = 'rgba(40,18,48,.85)'; c.lineWidth = 1.6; c.beginPath();
          for (const b of f.b) {
            const x = f.x + b.dx, y = f.y + b.dy, k = 0.25 + 0.3 * Math.sin(t * 7 + b.p), s = 7;
            c.moveTo(x - s, y - s * k); c.quadraticCurveTo(x - s * 0.4, y - s * k * 0.2, x, y); c.quadraticCurveTo(x + s * 0.4, y - s * k * 0.2, x + s, y - s * k);
          }
          c.stroke();
          if (f.x > W + 260) { S.flock = null; S.next = t + 18 + Math.random() * 25; }
        }
      }
    },
    { // 5 — aurora
      id: 'aurora', name: "Shimol yog'dusi",
      paint(c, W, H, S) {
        c.fillStyle = vgrad(c, 0, H, [[0, '#01030a'], [0.55, '#04122a'], [1, '#0b2a3c']]); c.fillRect(0, 0, W, H);
        stars(c, W, H, 420, H * 0.8, 13);
        const strip = (a, b) => { const cv = document.createElement('canvas'); cv.width = 4; cv.height = 256; const x = cv.getContext('2d'); x.fillStyle = vgrad(x, 0, 256, [[0, 'rgba(0,0,0,0)'], [0.55, a], [0.9, b], [1, 'rgba(0,0,0,0)']]); x.fillRect(0, 0, 4, 256); return cv; };
        S.sg = strip('rgba(60,255,170,.28)', 'rgba(170,255,215,.9)');
        S.sv = strip('rgba(170,90,255,.25)', 'rgba(255,140,220,.7)');
      },
      front(c, W, H) {
        treeline(c, W, H, H * 0.88, H * 0.08, H * 0.22, 22, 5, '#02070c');
        ridge(c, W, H, { base: H * 0.96, amp: H * 0.02, seed: 6, peaks: 2, jag: 0.1, fill: vgrad(c, H * 0.92, H, [[0, '#183842'], [1, '#08131b']]) });
      },
      anim(c, W, H, t, dt, S) {
        c.globalCompositeOperation = 'lighter';
        const step = Math.max(3, Math.round(W / 300));
        for (let k = 0; k < 3; k++) {
          const Y = H * (0.3 + k * 0.08), A = H * 0.08, hgt = H * (0.26 + k * 0.05), img = k === 2 ? S.sv : S.sg;
          for (let x = 0; x < W + step; x += step) {
            const y = Y + Math.sin(x * 0.0035 + t * 0.12 * (k + 1) + k) * A + Math.sin(x * 0.011 - t * 0.25 + k * 2) * A * 0.35;
            c.globalAlpha = (0.2 + 0.8 * (0.5 + 0.5 * Math.sin(x * 0.006 + t * 0.35 + k * 1.7))) * (k === 2 ? 0.45 : 0.6);
            c.drawImage(img, x, y - hgt, step, hgt);
          }
        }
        c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      }
    },
    { // 6 — forest with fireflies
      id: 'forest', name: "Tungi o'rmon",
      paint(c, W, H, S) {
        c.fillStyle = vgrad(c, 0, H, [[0, '#020a0c'], [0.6, '#06201f'], [1, '#0d302a']]); c.fillRect(0, 0, W, H);
        stars(c, W, H, 180, H * 0.5, 23, 0.8);
        const mx = W * 0.8, my = H * 0.2, mr = H * 0.045;
        glow(c, mx, my, mr * 7, 'rgba(210,255,220,.22)');
        c.fillStyle = '#eaf6e6'; c.beginPath(); c.arc(mx, my, mr, 0, TAU); c.fill();
        treeline(c, W, H, H * 0.7, H * 0.12, H * 0.26, 20, 41, '#0f302c');
        c.fillStyle = vgrad(c, H * 0.55, H, [[0, 'rgba(40,100,85,0)'], [1, 'rgba(40,100,85,.35)']]); c.fillRect(0, H * 0.55, W, H * 0.45);
        treeline(c, W, H, H * 0.8, H * 0.16, H * 0.34, 30, 42, '#082220');
        S.ff = sprite(48, 'rgba(255,255,200,1)', 'rgba(210,255,120,.55)');
      },
      front(c, W, H) {
        c.fillStyle = '#020c0b'; const r = rng(99);
        for (let x = -40; x < W + 60; x += 120 + r() * 200) pine(c, x, H * 1.03, H * (0.38 + r() * 0.28));
        ridge(c, W, H, { base: H * 0.97, amp: H * 0.02, seed: 7, peaks: 3, jag: 0.4, fill: '#020c0b' });
      },
      init(W, H, S) {
        S.b = Array.from({ length: Math.round(70 * Math.sqrt(fit(W, H))) }, () => ({ x: Math.random() * W, y: H * (0.45 + Math.random() * 0.5), vx: 0, vy: 0, p: Math.random() * TAU, s: 0.8 + Math.random() * 1.6, z: 0.5 + Math.random() * 0.8 }));
      },
      anim(c, W, H, t, dt, S) {
        c.globalCompositeOperation = 'lighter';
        for (const b of S.b) {
          b.vx += (Math.random() - 0.5) * 60 * dt; b.vy += (Math.random() - 0.5) * 60 * dt;
          b.vx = Math.max(-22, Math.min(22, b.vx)); b.vy = Math.max(-16, Math.min(16, b.vy));
          b.x += b.vx * dt; b.y += b.vy * dt;
          if (b.x < -20) b.x = W + 20; if (b.x > W + 20) b.x = -20;
          if (b.y < H * 0.4) b.vy += 10 * dt; if (b.y > H * 0.98) b.vy -= 10 * dt;
          const a = Math.max(0, Math.sin(t * b.s + b.p)); if (a < 0.02) continue;
          const s = 26 * b.z; c.globalAlpha = a * a; c.drawImage(S.ff, b.x - s / 2, b.y - s / 2, s, s);
        }
        c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      }
    },
    { // 7 — moonlit sea
      id: 'ocean', name: 'Oydin dengiz',
      paint(c, W, H, S) {
        const hz = H * 0.62; S.hz = hz;
        c.fillStyle = vgrad(c, 0, hz, [[0, '#040918'], [0.65, '#14204a'], [1, '#2f3f72']]); c.fillRect(0, 0, W, hz);
        stars(c, W, H, 260, hz * 0.85, 31);
        S.mx = W * 0.8; const my = H * 0.2, mr = H * 0.048;
        glow(c, S.mx, my, mr * 8, 'rgba(220,230,255,.25)');
        c.fillStyle = '#f2f1ea'; c.beginPath(); c.arc(S.mx, my, mr, 0, TAU); c.fill();
        c.fillStyle = vgrad(c, hz, H, [[0, '#17234d'], [1, '#040815']]); c.fillRect(0, hz, W, H - hz);
        glow(c, S.mx, hz, W * 0.35, 'rgba(150,170,255,.12)');
      },
      anim(c, W, H, t, dt, S) {
        const hz = S.hz, rows = 20;
        for (let j = 1; j <= rows; j++) {
          const k = j / rows, y0 = hz + Math.pow(k, 1.8) * (H - hz), amp = 1 + k * 7, len = 0.004 + (1 - k) * 0.02;
          c.strokeStyle = `rgba(160,180,240,${0.05 + k * 0.1})`; c.lineWidth = 0.6 + k * 1.2; c.beginPath();
          for (let x = 0; x <= W; x += 12) { const y = y0 + Math.sin(x * len + t * (0.6 + k) + j * 1.3) * amp; x ? c.lineTo(x, y) : c.moveTo(x, y); }
          c.stroke();
        }
        c.fillStyle = 'rgba(235,240,255,.75)';
        for (let i = 0; i < 46; i++) {
          const k = i / 46, y = hz + 3 + Math.pow(k, 1.5) * (H - hz) * 0.95, w = 10 + k * 120;
          const jit = Math.sin(t * 1.6 + i * 1.7) * w * 0.45, l = w * (0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2.3 + i * 2.9)));
          c.globalAlpha = 0.18 + 0.5 * (1 - k) * (0.5 + 0.5 * Math.sin(t * 3 + i));
          c.fillRect(S.mx + jit - l / 2, y, l, 1 + k * 2.2);
        }
        c.globalAlpha = 1;
      }
    },
    { // 8 — lofi haze (moving mesh gradient)
      id: 'haze', name: 'Lofi tuman',
      paint(c, W, H) { c.fillStyle = '#0e0b1f'; c.fillRect(0, 0, W, H); },
      anim(c, W, H, t) {
        const R = Math.max(W, H) * 0.55, cols = ['255,138,91', '209,77,143', '91,91,214', '47,179,168', '242,193,78'];
        c.globalCompositeOperation = 'screen';
        cols.forEach((col, i) => {
          const x = W * (0.5 + 0.38 * Math.sin(t * 0.05 * (i + 1) + i * 1.9)), y = H * (0.5 + 0.36 * Math.cos(t * 0.04 * (i + 2) + i * 2.6));
          glow(c, x, y, R, `rgba(${col},.55)`);
        });
        c.globalCompositeOperation = 'source-over';
      }
    },
    { // 9 — minimal
      id: 'minimal', name: 'Minimal',
      paint(c, W, H) {
        c.fillStyle = vgrad(c, 0, H, [[0, '#14161d'], [1, '#07080c']]); c.fillRect(0, 0, W, H);
        glow(c, W * 0.5, H * 0.45, Math.max(W, H) * 0.6, 'rgba(255,255,255,.04)');
      }
    }
  ];

  // ---------- runner ----------
  const R = { cv: null, x: null, sc: null, S: null, back: null, front: null, W: 0, H: 0, dpr: 1, raf: 0, last: 0, t0: performance.now() - 8000, animated: true };
  function layer(W, H, dpr) {
    const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(W * dpr)); cv.height = Math.max(1, Math.round(H * dpr));
    const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); return [cv, x];
  }
  function build() {
    const { sc, W, H, dpr } = R; R.S = {};
    const [b, bx] = layer(W, H, dpr); sc.paint(bx, W, H, R.S); R.back = b;
    if (sc.front) { const [f, fx] = layer(W, H, dpr); sc.front(fx, W, H, R.S); R.front = f; } else R.front = null;
    if (sc.init) sc.init(W, H, R.S);
  }
  function draw(now, still) {
    const t = (now - R.t0) / 1000, dt = still ? 0 : Math.min(0.1, (now - R.last) / 1000 || 0.033);
    R.last = now;
    const c = R.x;
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    c.drawImage(R.back, 0, 0, R.W, R.H);
    if (R.sc.anim) R.sc.anim(c, R.W, R.H, t, dt, R.S);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    if (R.front) c.drawImage(R.front, 0, 0, R.W, R.H);
  }
  function loop(now) {
    R.raf = requestAnimationFrame(loop);
    if (document.hidden || now - R.last < 31) return;
    draw(now);
  }
  function resize() {
    if (!R.cv) return;
    const W = innerWidth, H = innerHeight;
    R.dpr = Math.min(devicePixelRatio || 1, W * H > 1.8e6 ? 1 : 1.5);
    R.W = W; R.H = H;
    R.cv.width = Math.round(W * R.dpr); R.cv.height = Math.round(H * R.dpr);
    R.x.setTransform(R.dpr, 0, 0, R.dpr, 0, 0);
    if (R.sc) { build(); draw(performance.now(), true); }
  }
  function restart() {
    cancelAnimationFrame(R.raf); R.raf = 0;
    if (!R.sc) return;
    draw(performance.now(), true);
    if (R.animated && R.sc.anim) { R.last = performance.now(); R.raf = requestAnimationFrame(loop); }
  }
  let rt;
  const api = {
    list: scenes.map(s => ({ id: s.id, name: s.name })),
    mount(cv) { R.cv = cv; R.x = cv.getContext('2d'); addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 150); }); resize(); },
    set(id) { R.sc = scenes.find(s => s.id === id) || scenes[0]; build(); restart(); },
    stop() { cancelAnimationFrame(R.raf); R.raf = 0; R.sc = null; },
    animate(on) { R.animated = !!on; if (R.sc) restart(); },
    thumb(id, cv) {
      const sc = scenes.find(s => s.id === id); if (!sc) return;
      const W = 320, H = 200, S = {};
      cv.width = W; cv.height = H; const c = cv.getContext('2d');
      sc.paint(c, W, H, S);
      if (sc.init) sc.init(W, H, S);
      if (sc.anim) sc.anim(c, W, H, 8, 0, S);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      if (sc.front) { const [f, fx] = layer(W, H, 1); sc.front(fx, W, H, S); c.drawImage(f, 0, 0); }
    }
  };
  g.SokinScenes = api;
})(window);
