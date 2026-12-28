import { $, $$, calm } from './utils.js';
import { LAND } from './land-points.js';

const rad = Math.PI / 180;
const BOSTON = [-71.06, 42.36];
const PLACES = [
  [-73.98, 40.76],
  [-120, 39.22],
  [-75.9, 39.7],
  [-90.5, 19.8],
].map((at) => ({ at }));
function vec(lo, la) {
  let c = Math.cos(la * rad);
  return [c * Math.sin(lo * rad), Math.sin(la * rad), c * Math.cos(lo * rad)];
}
function turn(v, sl, cl, sp, cp) {
  let x = v[0] * cl - v[2] * sl,
    z = v[0] * sl + v[2] * cl;
  return [x, v[1] * cp - z * sp, v[1] * sp + z * cp];
}

const dots = [];
for (let i = 0; i < LAND.length; i += 2) dots.push(vec(LAND[i], LAND[i + 1]));

export function init(box) {
  const canvas = $('canvas', box);
  const ctx = canvas.getContext('2d');
  const tags = $('.globe__tags', box);
  const cards = $$('.project');
  let W, H, R, cx, cy, dpr;
  const colors = {};
  let view = [-60, 24];
  let goal = null;
  let drag = null;
  let active = -1;
  let grow = 0;
  let visible = false;
  let running = false;

  PLACES.forEach((p, i) => {
    const card = cards[i];
    p.button = card.querySelector('button');
    p.button.addEventListener('click', () => choose(i));
    card.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') choose(i);
    });
    p.button.addEventListener('focus', () => choose(i));
    p.tag = document.createElement('div');
    p.tag.className = 'tag';
    p.tag.textContent = p.button.textContent;
    const small = document.createElement('small');
    small.textContent = card.querySelector('p').textContent;
    p.tag.append(small);
    tags.append(p.tag);
  });

  function choose(i) {
    if (i === active) return;
    active = i;
    PLACES.forEach((p, n) => {
      p.button.setAttribute('aria-pressed', n === i);
      p.tag.toggleAttribute('data-on', n === i);
      cards[n].toggleAttribute('data-on', n === i);
    });
    let [lo, la] = PLACES[i].at;
    const narrow = W < 640 ? 0.6 : 0.3;
    goal = [-95 + (lo + 95) * narrow, 33 + (la - 33) * narrow];
    grow = 0;
    if (calm) {
      view = goal;
      goal = null;
      grow = 1;
    }
    wake();
  }

  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = box.clientWidth;
    H = box.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    R = Math.max(W * 0.72, H * 1.25);
    cx = W / 2;
    cy = H / 2;
    paintColors();
    wake();
  }

  function paintColors() {
    const probe = document.createElement('i');
    probe.style.transition = 'none';
    box.append(probe);
    [
      ['dot', '--fg-subtle'],
      ['arc', '--secondary'],
      ['mark', '--primary'],
      ['line', '--border'],
    ].forEach(([k, v]) => {
      probe.style.color = `var(${v})`;
      colors[k] = getComputedStyle(probe).color;
    });
    probe.remove();
  }

  function draw() {
    const sl = Math.sin(view[0] * rad),
      cl = Math.cos(view[0] * rad),
      sp = Math.sin(view[1] * rad),
      cp = Math.cos(view[1] * rad);
    const put = (v) => {
      let t = turn(v, sl, cl, sp, cp);
      return [cx + t[0] * R, cy - t[1] * R, t[2]];
    };
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = colors.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, 7);
    ctx.stroke();
    ctx.fillStyle = colors.dot;
    const s = Math.max(2, R / 230);
    dots.forEach((v) => {
      const p = put(v);
      if (p[2] < 0.02 || p[1] > H + 4) return;
      ctx.globalAlpha = 0.28 + p[2] * 0.72;
      let k = s * (0.5 + p[2] * 0.7);
      ctx.fillRect(p[0] - k / 2, p[1] - k / 2, k, k);
    });
    ctx.globalAlpha = 1;

    const home = vec(...BOSTON);
    PLACES.forEach((p, i) => {
      const to = vec(...p.at);
      let on = i === active;
      const end = on ? grow : 1;
      const w = Math.acos(Math.min(1, home[0] * to[0] + home[1] * to[1] + home[2] * to[2]));
      ctx.strokeStyle = colors.arc;
      ctx.lineWidth = on ? 2.5 : 1;
      ctx.globalAlpha = on ? 1 : 0.45;
      ctx.beginPath();
      for (let n = 0; n <= 48 * end; n++) {
        const t = n / 48,
          a = Math.sin((1 - t) * w) / Math.sin(w),
          b = Math.sin(t * w) / Math.sin(w),
          h = 1 + Math.sin(t * Math.PI) * Math.min(w, 1) * 0.12;
        let q = put([0, 1, 2].map((j) => (home[j] * a + to[j] * b) * h));
        if (n) ctx.lineTo(q[0], q[1]);
        else ctx.moveTo(q[0], q[1]);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
      p.spot = put(to);
    });
    const start = put(home);
    ctx.fillStyle = colors.arc;
    ctx.fillRect(start[0] - 3, start[1] - 3, 6, 6);
    PLACES.forEach((p, i) => {
      const q = p.spot,
        on = i === active,
        k = on ? 14 : 10;
      const shown = q[2] > 0.08 && q[0] > 0 && q[0] < W && q[1] > 0 && q[1] < H;
      if (shown) {
        ctx.fillStyle = on ? colors.mark : colors.arc;
        ctx.fillRect(q[0] - k / 2, q[1] - k / 2, k, k);
      }
      const tw = p.tag.offsetWidth,
        th = p.tag.offsetHeight;
      const x = Math.max(8, Math.min(W - tw - 8, W < 640 ? q[0] - tw / 2 : q[0] + 16));
      const y = Math.min(H - th - 8, q[1] + (W < 640 ? 16 : -th / 2 + 24));
      p.tag.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      p.tag.style.visibility = shown && on ? 'visible' : 'hidden';
    });
  }

  function wake() {
    if (!running && visible) {
      running = true;
      requestAnimationFrame(frame);
    }
  }

  function frame(now) {
    let more = false;
    if (goal && !drag) {
      const d = ((goal[0] - view[0] + 540) % 360) - 180,
        e = goal[1] - view[1];
      view = [view[0] + d * 0.06, view[1] + e * 0.06];
      if (Math.abs(d) + Math.abs(e) < 0.05) goal = null;
      more = true;
    }
    if (grow < 1) {
      grow = Math.min(1, grow + 0.022);
      more = true;
    }
    if (drag) more = true;
    draw();
    running = more && visible;
    if (running) requestAnimationFrame(frame);
  }

  canvas.addEventListener('pointerdown', (e) => {
    const near = PLACES.findIndex((p) => Math.hypot(p.spot[0] - e.offsetX, p.spot[1] - e.offsetY) < 22);
    if (near >= 0) return choose(near);
    drag = [e.clientX, e.clientY];
    goal = null;
    canvas.setPointerCapture(e.pointerId);
    wake();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    view = [
      view[0] - ((e.clientX - drag[0]) * 60) / R,
      Math.max(-60, Math.min(70, view[1] + ((e.clientY - drag[1]) * 60) / R)),
    ];
    drag = [e.clientX, e.clientY];
  });
  ['pointerup', 'pointercancel'].forEach((n) =>
    canvas.addEventListener(n, () => {
      drag = null;
    }),
  );

  new IntersectionObserver(
    (e) => {
      const first = active < 0;
      visible = e[0].isIntersecting;
      if (!visible) return;
      if (first) choose(0);
      else wake();
    },
    { threshold: 0.1 },
  ).observe(box);
  new ResizeObserver(size).observe(box);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    paintColors();
    wake();
  });
  new MutationObserver(() => {
    paintColors();
    wake();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}
