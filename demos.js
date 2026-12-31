'use strict';
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Cabin windows, drawn for the internship that has no public demo */
const CABIN = `<svg class="cabin" viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Drawing of an aircraft cabin wall with three windows">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f6fe4"/><stop offset="1" stop-color="#bfe0fb"/></linearGradient>
  <clipPath id="pane"><rect x="-52" y="-78" width="104" height="156" rx="48"/></clipPath></defs>
  <rect width="640" height="400" fill="#dbe7f7"/><rect y="312" width="640" height="88" fill="#b9cce8"/><rect y="306" width="640" height="8" fill="#f4f8fd"/>
  ${[110, 320, 530].map((x, i) => `<g transform="translate(${x} 168)"><rect x="-80" y="-108" width="160" height="216" rx="70" fill="#c5d6ee"/><rect x="-76" y="-108" width="152" height="208" rx="68" fill="#f7fafe"/><rect x="-58" y="-84" width="116" height="168" rx="54" fill="#a9bedd"/>
  <g clip-path="url(#pane)"><rect x="-52" y="-78" width="104" height="156" fill="url(#sky)"/><g fill="#fff"><ellipse cx="${[-20, 26, -8][i]}" cy="52" rx="58" ry="20"/><ellipse cx="${[24, -26, 34][i]}" cy="66" rx="50" ry="24"/></g>${i === 2 ? '<path d="M-60 34 60-6v14L-60 62z" fill="#eef4fc"/><path d="M-60 52 60 4v4L-60 62z" fill="#9db4d6"/>' : ''}
  <rect x="-52" y="-78" width="104" height="${[34, 0, 0][i]}" fill="#eef3fa"/></g></g>`).join('')}
</svg>`;

const SIM_HTML = `<div class="sim">
  <div class="stage"><canvas class="room" role="img" aria-label="A person in a room between two small Wi-Fi boards. Lines between the boards ripple when the person moves."></canvas>
  <p class="status" role="status"><b>Watching the room</b><span></span></p></div>
  <div class="bar"><div class="acts" role="group" aria-label="Make the person move"><button data-act="walk">Walk</button><button data-act="push">Push-ups</button><button data-act="sit">Sit down hard</button><button data-act="fall">Fall</button></div><button class="pause">Pause</button></div>
  <div class="panels"><figure><canvas class="motion" role="img" aria-label="Motion level over the last twelve seconds"></canvas><figcaption>Motion in the Wi-Fi signal</figcaption></figure>
  <figure><canvas class="thermal" width="32" height="24" role="img" aria-label="Low-resolution thermal view of the person"></canvas><figcaption>Thermal check</figcaption></figure></div>
  <p class="fine">Simplified simulation with a made-up signal. The real detector follows the same steps.</p></div>`;

const TERM_HTML = `<div class="term"><div class="casts" role="group" aria-label="Choose a recording"><button data-cast="stress" aria-pressed="true">Stress test</button><button data-cast="multiply" aria-pressed="false">Multiply</button><button data-cast="bad" aria-pressed="false">Bad input</button><button class="replay">Replay</button></div>
  <pre tabindex="0" aria-label="Terminal recording"></pre><p class="fine">Real recordings from the emulator, with simulated registers</p></div>`;

function mountVideo(root) {
  const v = root.querySelector('video'), b = root.querySelector('.play');
  v.onplay = () => { b.textContent = 'Pause'; };
  v.onpause = () => { b.textContent = 'Play'; };
  b.onclick = () => { if (v.paused) v.play(); else v.pause(); };
  if (!REDUCED) v.play().catch(() => {});
}

function mountTerm(root) {
  const term = root.querySelector('pre'), CLS = { 1: 'b', 31: 'r', 32: 'g', 33: 'y', 34: 'u', 36: 'c' };
  let timer = 0, cls = '', cast = 'stress';
  const put = text => {
    text.replace(/\r/g, '').split(/(\x1b\[[\d;]*m)/).forEach(part => {
      const m = /^\x1b\[([\d;]*)m$/.exec(part);
      if (m) { cls = m[1].split(';').map(c => CLS[+c] || '').join(' ').trim(); return; }
      if (!part) return;
      const s = document.createElement('span'); s.className = cls; s.textContent = part; term.append(s);
    });
    term.scrollTop = term.scrollHeight;
  };
  const play = name => {
    clearTimeout(timer); cast = name; cls = ''; term.textContent = '';
    root.querySelectorAll('[data-cast]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cast === name));
    const ev = window.CASTS[name];
    if (REDUCED) { ev.forEach(e => put(e[1])); return; }
    let i = 0;
    const next = () => {
      if (!root.isConnected) return;
      put(ev[i][1]); i++;
      if (i < ev.length) timer = setTimeout(next, Math.min(1500, (ev[i][0] - ev[i - 1][0]) * 1000));
    };
    next();
  };
  root.querySelector('.casts').addEventListener('click', e => {
    if (e.target.dataset.cast) play(e.target.dataset.cast); else if (e.target.classList.contains('replay')) play(cast);
  });
  play('stress');
}

/* Fall detector simulation. mini draws only the room, for the tile on the first screen */
function mountSim(root, mini) {
  if (!mini) root = root.querySelector('.sim');
  // Poses: joint positions in units of body height, y up from the floor.
  // Order: head, neck, hip, kneeL, footL, kneeR, footR, elbowL, handL, elbowR, handR
  const POSE = {
    stand:  [[0,.92],[0,.79],[0,.5],[-.04,.26],[-.05,0],[.05,.26],[.06,0],[-.1,.64],[-.11,.48],[.1,.64],[.12,.48]],
    trip:   [[.3,.66],[.22,.56],[.02,.4],[-.05,.21],[-.12,.02],[.1,.2],[.06,0],[.34,.5],[.44,.42],[.28,.38],[.4,.28]],
    lying:  [[.47,.07],[.35,.06],[.03,.06],[-.18,.12],[-.4,.03],[-.2,.05],[-.42,.03],[.26,.03],[.42,.03],[.2,.05],[.08,.03]],
    pushUp: [[.5,.4],[.4,.34],[.02,.21],[-.19,.12],[-.42,.03],[-.19,.12],[-.42,.03],[.41,.18],[.41,0],[.41,.18],[.41,0]],
    pushDn: [[.52,.16],[.42,.12],[.02,.09],[-.2,.07],[-.42,.03],[-.2,.07],[-.42,.03],[.3,.17],[.41,0],[.3,.17],[.41,0]],
    sit:    [[-.03,.53],[-.05,.4],[0,.07],[.2,.24],[.34,0],[.22,.22],[.37,0],[.04,.26],[.17,.2],[.02,.24],[.15,.19]],
  };
  const mix = (a, b, t) => a.map((p, i) => [p[0] + (b[i][0] - p[0]) * t, p[1] + (b[i][1] - p[1]) * t]);
  const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
  const walkPose = ph => {
    const p = POSE.stand.map(q => q.slice()), s = Math.sin(ph), lift = Math.cos(ph);
    p[3][0] = .1 * s; p[4] = [.17 * s, Math.max(0, lift) * .06];
    p[5][0] = -.1 * s; p[6] = [-.17 * s, Math.max(0, -lift) * .06];
    p[7][0] = -.09 * s; p[8] = [-.17 * s, .5]; p[9][0] = .09 * s; p[10] = [.17 * s, .5];
    return p;
  };

  const LIMIT = 15, CALM = 3.5, RESUME = 5.5, STILL_S = 3, SPAN = 12;
  const q = s => root.querySelector(s);
  const room = q('.room'), motion = q('.motion'), thermal = q('.thermal'), status = q('.status');
  const C = { calm: '#1a2f86', alert: '#d92d43' };
  let act = 'walk', t0 = 0, now = 0, from = POSE.stand, pose = POSE.stand, x = .3, dir = 1, level = 1, phase = 0;
  let state = 'watch', stateAt = 0, hist = [], lastHop = 0, auto = true, running = !REDUCED, visible = true, prev = 0;

  const TEXT = {
    watch:  ['Watching the room', ''],
    spike:  ['Sudden movement', 'Waiting to see if it stops'],
    still:  ['Gone still', 'Counting three seconds, then checking the thermal camera'],
    fall:   ['Fall detected, Room 1', 'Wi-Fi and thermal camera agree'],
    veto:   ['No alert', 'The thermal camera sees someone upright'],
    moving: ['No alert', 'They’re still moving'],
  };
  const setState = s => {
    if (s === state) return;
    state = s; stateAt = now;
    if (status) { status.firstChild.textContent = TEXT[s][0]; status.lastChild.textContent = TEXT[s][1]; }
    root.classList.toggle('alert', s === 'fall');
  };
  const setAct = a => {
    act = a; t0 = now; from = pose;
    root.querySelectorAll('.acts button').forEach(b => b.setAttribute('aria-pressed', b.dataset.act === a));
  };

  // Body position and signal strength for the current action
  function step(dt) {
    const t = now - t0, wob = 1 + .22 * Math.sin(now * 7) + .15 * Math.sin(now * 17.3);
    let want = 1;
    if (act === 'walk') {
      const up = ease(t / .9);
      if (up >= 1) { x += dir * dt * .075; if (x > .7) dir = -1; if (x < .3) dir = 1; phase += dt * 5.6; }
      pose = up < 1 ? mix(from, POSE.stand, up) : walkPose(phase);
      want = 5.2 * wob;
    } else if (act === 'push') {
      const k = ease(t / 1.1);
      pose = mix(from, mix(POSE.pushDn, POSE.pushUp, .5 + .5 * Math.sin(now * 3.4)), k);
      want = 7 * wob;
    } else if (act === 'fall') {
      if (t < .35) pose = mix(from, POSE.trip, ease(t / .35));
      else pose = mix(POSE.trip, POSE.lying, Math.min(1, ((t - .35) / .3) ** 2));
      want = t < .75 ? 46 : 1.2;
    } else if (act === 'sit') {
      pose = mix(from, POSE.sit, ease(t / .6));
      want = t > .1 && t < .7 ? 23 : 1.2;
    }
    level += (want - level) * Math.min(1, dt * (want > level ? 14 : 4.5));
  }

  // Same order of checks as the real detector, with far fewer of them
  const lying = () => {
    const xs = pose.map(p => p[0]), ys = pose.map(p => p[1]);
    return (Math.max(...xs) - Math.min(...xs)) / (Math.max(...ys) - Math.min(...ys) + .08) > 1.2;
  };
  function detect() {
    const inState = now - stateAt;
    if (state === 'watch') { if (level > LIMIT) setState('spike'); }
    else if (state === 'spike') {
      if (level < CALM) setState('still');
      else if (inState > 2.5) setState('moving');
    } else if (state === 'still') {
      if (level > RESUME) setState('moving');
      else if (inState > STILL_S) setState(lying() ? 'fall' : 'veto');
    } else if (state === 'fall') { if (level > 4 && act !== 'fall') setState('watch'); }
    else if (inState > 2.6) setState('watch');
  }

  const SCRIPT = [['walk', 4.5], ['fall', 8.5], ['walk', 4.5], ['sit', 8], ['walk', 3.5], ['push', 6]];
  let line = 0;
  function director() {
    if (auto && now - t0 > SCRIPT[line][1]) { line = (line + 1) % SCRIPT.length; setAct(SCRIPT[line][0]); }
  }

  const fit = c => {
    const r = devicePixelRatio || 1, w = c.clientWidth, h = c.clientHeight;
    if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); }
    const g = c.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h);
    return [g, w, h];
  };
  const BONES = [[1, 2, 1.5], [2, 3, 1.1], [3, 4, .95], [2, 5, 1.1], [5, 6, .95], [1, 7, .8], [7, 8, .7], [1, 9, .8], [9, 10, .7]];
  function body(g, bx, by, H, fat) {
    g.lineCap = g.lineJoin = 'round';
    const P = pose.map(p => [bx + p[0] * H, by - p[1] * H]);
    for (const [a, b, w] of BONES) {
      g.lineWidth = w * fat; g.beginPath(); g.moveTo(...P[a]); g.lineTo(...P[b]); g.stroke();
    }
    g.beginPath(); g.arc(P[0][0], P[0][1], fat * .92, 0, 7); g.fill();
    return P;
  }

  function board(g, bx, by, s, label, right) {
    g.fillStyle = '#fff'; g.fillRect(bx - s * .5, by - s, s, s * 2);
    g.fillStyle = root.classList.contains('alert') ? C.alert : C.calm; g.fillRect(bx - s * .3, by - s * .8, s * .6, s * .55);
    g.fillStyle = '#fff';
    if (mini) return;
    g.font = '600 14px "Hanken Grotesk",sans-serif'; g.textAlign = right ? 'right' : 'left';
    g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = root.classList.contains('alert') ? C.alert : C.calm;
    g.strokeText(label, right ? bx + s * .5 : bx - s * .5, by + s + 18);
    g.fillText(label, right ? bx + s * .5 : bx - s * .5, by + s + 18);
  }

  function drawRoom() {
    const [g, w, h] = fit(room), alert = root.classList.contains('alert');
    const pad = Math.max(w * .05, 18), floor = h - 5, H = Math.min(h * (mini ? .72 : .6), 270), s = Math.max(11, H * .062);
    const L = pad + s, R = w - pad - s, by = floor - H * .24, bx = w * x;
    const cy = H * (pose[1][1] + pose[2][1]) / 2, half = Math.max(...pose.map(p => Math.abs(p[0]))) * H + H * .1;
    const N = mini ? 13 : w < 600 ? 17 : 25, amp = Math.min(30, 2 + level * 1.7) * (H / 260);
    // Wi-Fi subcarriers between the boards, disturbed where the body is
    g.lineWidth = w < 600 ? 1.1 : 1.4; g.strokeStyle = alert ? 'rgba(255,255,255,.7)' : 'rgba(150,190,255,.8)';
    for (let i = 0; i < N; i++) {
      const v = i / (N - 1) - .5, bulge = v * H * 1.22;
      g.beginPath();
      for (let px = L; px <= R + 1; px += 5) {
        const u = (px - L) / (R - L), env = Math.sin(Math.PI * Math.min(1, u)) ** .7;
        const d = (px - bx) / (half * 1.25), near = Math.exp(-d * d), after = px > bx ? Math.exp(-(px - bx) / (w * .22)) * .45 : 0;
        const yb = by - H * .16 * env + bulge * env;
        const lift = 1 - Math.min(1, Math.abs((floor - yb) - cy) / (H * .75)) * .6;
        const wave = Math.sin(px * .045 - now * 9 + i * .55) * amp * .5 * (near + after) * lift + Math.sin(px * .012 + now * 1.4 + i) * 1.2 * env;
        const y = Math.min(floor - 2, yb + wave);
        px === L ? g.moveTo(px, y) : g.lineTo(px, y);
      }
      g.stroke();
    }
    g.fillStyle = '#fff'; g.fillRect(0, floor, w, 3);
    board(g, L, by, s, 'Transmitter', false); board(g, R, by, s, 'Receiver', true);
    // Person, with an outline in the background colour so the lines stop around it
    const fat = H * .083;
    g.strokeStyle = g.fillStyle = alert ? C.alert : C.calm; body(g, bx, floor - fat * .55, H, fat * 1.75);
    g.strokeStyle = g.fillStyle = '#fff'; body(g, bx, floor - fat * .55, H, fat);
    g.fillRect(0, floor, w, 3);
  }

  function drawMotion() {
    const [g, w, h] = fit(motion), y = v => h - 8 - (h - 16) * Math.log(Math.max(1, v)) / Math.log(60);
    g.font = '500 13px "Hanken Grotesk",sans-serif'; g.fillStyle = '#5c5c58'; g.strokeStyle = '#d92d43';
    g.setLineDash([5, 5]); g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, y(LIMIT)); g.lineTo(w, y(LIMIT)); g.stroke(); g.setLineDash([]);
    g.strokeStyle = '#2a50e6'; g.lineWidth = 2.5; g.lineJoin = 'round'; g.beginPath();
    hist.forEach(([t, v], i) => { const px = w - (now - t) / SPAN * w; i ? g.lineTo(px, y(v)) : g.moveTo(px, y(v)); });
    g.stroke();
    g.fillStyle = '#fff'; g.fillRect(6, y(LIMIT) - 21, 78, 18); g.fillStyle = '#5c5c58'; g.fillText('Spike level', 10, y(LIMIT) - 7);
  }

  const small = document.createElement('canvas'); small.width = 32; small.height = 24;
  const sg = small.getContext('2d', { willReadFrequently: true });
  function drawThermal() {
    sg.fillStyle = '#000'; sg.fillRect(0, 0, 32, 24); sg.strokeStyle = sg.fillStyle = '#fff';
    body(sg, 4 + x * 24, 22, 19, 2.5);
    const src = sg.getImageData(0, 0, 32, 24), d = src.data;
    for (let i = 0; i < d.length; i += 4) {
      const n = (Math.sin(i * 12.9898 + Math.floor(now * 4) * 78.2) * 43758.5) % 1;
      const v = Math.min(1, d[i] / 255 * .9 + .07 + Math.abs(n) * .09);
      d[i] = 255 * Math.min(1, v * 1.9 - .35 + .05); d[i + 1] = v > .5 ? 255 * (v - .42) * 1.5 : 40 + 60 * v; d[i + 2] = v > .4 ? 40 : 92 + 120 * v;
    }
    thermal.getContext('2d').putImageData(src, 0, 0);
  }

  const draw = () => { drawRoom(); if (!mini) { drawMotion(); drawThermal(); } };
  function advance(dt) {
    now += dt; director(); step(dt);
    if (now - lastHop >= .1) { lastHop = now; hist.push([now, level * (1 + .08 * Math.sin(now * 31))]); hist = hist.filter(p => now - p[0] < SPAN + .5); }
    detect();
  }
  const loop = ts => {
    if (!root.isConnected) { seen.disconnect(); sized.disconnect(); return; }
    if (running && visible) { advance(Math.min(.05, (ts - prev) / 1000 || 0)); draw(); }
    prev = ts; requestAnimationFrame(loop);
  };
  if (!mini) q('.acts').addEventListener('click', e => {
    const a = e.target.dataset.act; if (!a) return;
    auto = false; setAct(a);
    // Pressing Sit or Fall again, or while already down, should still show a clean attempt
    if (a === 'fall' || a === 'sit') { if (!['stand', 'walk'].includes(a) && from[0][1] < .7) from = pose = POSE.stand; if (state !== 'watch') setState('watch'); level = Math.min(level, 6); }
    setRunning(true);
  });
  const setRunning = r => { running = r; if (!mini) q('.pause').textContent = r ? 'Pause' : 'Play'; };
  if (!mini) q('.pause').addEventListener('click', () => setRunning(!running));
  const seen = new IntersectionObserver(es => { visible = es[0].isIntersecting; }); seen.observe(root);
  const sized = new ResizeObserver(draw); sized.observe(room);

  // Start mid-walk with a filled chart. With reduced motion, hold still until asked.
  setAct('walk'); for (let i = 0; i < 80; i++) { now += .1; step(.1); hist.push([now, level]); }
  t0 = now - 2.2; setRunning(running); draw();
  document.fonts?.ready.then(draw);
  requestAnimationFrame(loop);
}
