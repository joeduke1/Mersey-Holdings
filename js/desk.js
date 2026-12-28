import { $$, calm } from './utils.js';

export function init(desk) {
  if (calm) return;
  const things = $$('.thing', desk);

  const shift = () => {
    const y = desk.getBoundingClientRect().top;
    if (y > innerHeight || y < -desk.offsetHeight) return;
    things.forEach((el, i) => {
      el.style.translate = `0 ${(y * (0.04 + (i % 3) * 0.03)).toFixed(1)}px`;
    });
  };

  addEventListener('scroll', shift, { passive: true });
  shift();
}
