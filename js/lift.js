import { $, $$, calm, clamp, setCurrent } from './utils.js';

export function init(house) {
  const lift = $('#lift');
  const car = $('.lift__car', lift);
  const floors = $$('.floor', house);
  const arts = $$('.floor__art', house);
  const links = $$('a', lift);
  let last = scrollY;
  let sway = 0;
  let busy = false;
  let riding = false;

  function light(f, box) {
    f.style.setProperty(
      '--r',
      Math.ceil(Math.hypot(box.width, Math.min(box.height, innerHeight - box.top))) + 'px',
    );
    f.setAttribute('data-lit', '');
    setTimeout(() => f.setAttribute('data-on', ''), calm ? 0 : 850);
  }

  function ride() {
    const box = car.getBoundingClientRect();
    const mid = box.top + box.height / 2;
    const edges = floors.map((f) => f.getBoundingClientRect());
    let n = edges.filter((e) => e.top <= mid).length;
    floors.forEach((f, i) => {
      if (i < n && !f.hasAttribute('data-lit') && edges[0].top < innerHeight * 0.75) light(f, edges[i]);
    });
    n = Math.max(1, n);
    lift.dataset.floor = n;
    lift.toggleAttribute(
      'data-open',
      !riding && edges.slice(1).every((e) => e.top < box.top - 10 || e.top > box.bottom + 10),
    );
    setCurrent(links, n - 1);
    arts.forEach((art) => {
      const a = art.getBoundingClientRect();
      if (a.top + a.height * 0.45 < innerHeight && !art.dataset.seen) {
        art.dataset.seen = 'yes';
        const drawn = () => art.setAttribute('data-drawn', '');
        const img = art.querySelector('img');
        if (img.complete) drawn();
        else img.addEventListener('load', drawn);
      }
      art.style.setProperty('--pan', clamp((innerHeight * 0.95 - a.top) / (innerHeight * 0.85)).toFixed(3));
    });
  }

  function arrive() {
    if (!riding) return;
    riding = false;
    document.documentElement.style.scrollBehavior = '';
    ride();
  }
  links.forEach((a) =>
    a.addEventListener('click', () => {
      if (calm) return;
      document.documentElement.style.scrollBehavior = 'smooth';
      riding = true;
      setTimeout(arrive, 2500);
    }),
  );

  addEventListener('scrollend', arrive);

  function swing() {
    sway *= 0.94;
    house.style.setProperty('--sway', (Math.sin(performance.now() / 260) * sway).toFixed(2) + 'deg');
    if (sway > 0.05) requestAnimationFrame(swing);
    else {
      busy = false;
      house.style.setProperty('--sway', '0deg');
    }
  }

  addEventListener(
    'scroll',
    () => {
      ride();
      if (calm) return;
      sway = Math.min(9, sway + Math.abs(scrollY - last) / 60);
      last = scrollY;
      if (!busy) {
        busy = true;
        requestAnimationFrame(swing);
      }
    },
    { passive: true },
  );

  addEventListener('resize', ride);
  ride();

  function clock() {
    let [h, m] = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York',
      hour: 'numeric',
      minute: 'numeric',
      hourCycle: 'h23',
    })
      .format(new Date())
      .split(':')
      .map(Number);
    house.style.setProperty('--h', (h % 12) * 30 + m / 2 + 'deg');
    house.style.setProperty('--m', m * 6 + 'deg');
  }
  clock();
  setInterval(clock, 20000);
}
