import { $, $$, calm, clamp, setCurrent } from './utils.js';

const DIVE = 2;
const ease = (x) => x * x * (3 - 2 * x);

export function init(root) {
  if (calm) return;
  const trip = $('.voyage__trip', root);
  const stage = $('.voyage__stage', trip);
  const world = $('.voyage__world', trip);
  const far = $('.voyage__far', trip);
  const deep = $('.voyage__deep', trip);
  const ship = $('.voyage__ship', trip);
  const sun = $('.voyage__sun', trip);
  const waves = $$('.voyage__sea i', trip);
  const legs = $$('.leg', trip);
  const course = $('.course', trip);
  const links = $$('a', course);
  const scenes = legs.map((l) => $('.leg__art', l));

  scenes.forEach((img, i) => {
    img.loading = 'eager';
    (i === DIVE ? deep : far).append(img);
  });
  far.insertAdjacentHTML(
    'beforeend',
    '<svg class="tower-clock" viewBox="-50 -50 100 100" aria-hidden="true"><path d="M0 0v-24"/><path d="M0 0v-36" stroke-width="5"/></svg>',
  );
  const clock = $('.tower-clock', far);
  const hands = clock.querySelectorAll('path');
  stage.append(course);
  stage.hidden = false;
  trip.classList.add('voyage--live');

  let at = null;
  let waiting = false;
  let W;
  let H;

  function where() {
    const small = W < 1024;
    const mid = small ? H + (innerHeight - H) * 0.6 : H * 0.55;
    let box = legs.map((l) => {
      const a = $('.leg__page', l).getBoundingClientRect().top - (small ? 0 : H * 0.12);
      const b =
        ($('.soundings', l) || $('.leg__page', l)).getBoundingClientRect().bottom - (small ? 0 : H * 0.1);
      return [a, b];
    });
    if (mid <= box[0][1]) return 0;
    for (let i = 1; i < box.length; i++) {
      if (mid < box[i][0]) return i - 1 + ease(clamp((mid - box[i - 1][1]) / (box[i][0] - box[i - 1][1])));
      if (mid <= box[i][1]) return i;
    }
    return box.length - 1;
  }

  function size() {
    W = innerWidth;
    H = stage.offsetHeight;
    const s = scenes[3];
    clock.style.left = s.offsetLeft + s.offsetWidth * 0.4987 + 'px';
    clock.style.bottom = s.offsetHeight * (1 - 0.2707) - 1 + 'px';
    clock.style.width = s.offsetWidth * 0.05 + 'px';
  }

  function draw(p) {
    const gap = W * 1.1;
    scenes.forEach((s, i) => {
      if (i === DIVE) return;
      const x = (i - p) * gap;
      s.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
      s.style.visibility = Math.abs(i - p) < 1.1 ? '' : 'hidden';
      if (i === 3) clock.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0) translate(-50%, 50%)`;
    });
    const dive = ease(clamp(1.5 - Math.abs(p - DIVE) * 1.5));
    world.style.transform = `translate3d(0, ${(-0.66 * dive * H).toFixed(1)}px, 0)`;
    scenes[DIVE].style.transform = `translate3d(0, ${((dive - 1) * H * 0.35).toFixed(1)}px, 0)`;
    scenes[DIVE].style.visibility = dive > 0 ? '' : 'hidden';
    waves.forEach((w, i) => {
      w.style.transform = `translate3d(${(-(p * W * (0.5 + i * 0.45)) % 240).toFixed(1)}px, 0, 0)`;
    });
    const d = p / 4,
      sunX = W < 1024 ? 0.6 + d * 0.18 : 0.435 + d * 0.44;
    sun.style.transform = `translate3d(${(sunX * W).toFixed(1)}px, ${((0.03 + 0.33 * d * d * d - 0.66 * dive) * H).toFixed(1)}px, 0)`;
    hands[0].setAttribute('transform', `rotate(${(300 + (p * 360) / 4).toFixed(1)})`);
    hands[1].setAttribute('transform', `rotate(${(p * 360 * 3).toFixed(1)})`);
  }

  function step() {
    const to = where();
    if (at === null) at = to;
    at += (to - at) * 0.14;
    if (Math.abs(to - at) < 0.0008) at = to;
    draw(at);
    ship.style.transform = `translateX(-50%) rotate(${clamp((to - at) * 32, -7, 7).toFixed(2)}deg)`;
    setCurrent(links, Math.round(at));
    waiting = at !== to;
    if (waiting) requestAnimationFrame(step);
  }

  function wake() {
    if (!waiting) {
      waiting = true;
      requestAnimationFrame(step);
    }
  }
  links.forEach((a, i) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const page = legs[i].querySelector('.leg__page');
      const box = page.getBoundingClientRect();
      const top = W < 1024 ? H + 32 : Math.max(90, (innerHeight - box.height) / 2);
      scrollTo({ top: scrollY + box.top - top, behavior: 'smooth' });
      history.replaceState(null, '', a.hash);
      page.tabIndex = -1;
      page.focus({ preventScroll: true });
    }),
  );

  addEventListener('scroll', wake, { passive: true });

  addEventListener('resize', () => {
    size();
    wake();
  });
  scenes[3].decode().then(size, size);
  size();
  step();
}
