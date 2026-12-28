import { $, calm } from './utils.js';

export function init(section) {
  if (calm) return;
  const stage = $('.time__stage', section);

  const update = () => {
    const box = section.getBoundingClientRect();
    if (box.bottom < -200 || box.top > innerHeight + 200) return;

    const pinned = box.height > innerHeight * 1.6;
    const view = stage.getBoundingClientRect();
    const night = pinned
      ? -box.top > (box.height - innerHeight) * 0.45
      : view.top + view.height / 2 < innerHeight * 0.45;
    const theme = night ? 'dark' : 'light';
    if (section.dataset.theme !== theme) section.dataset.theme = theme;
  };

  section.dataset.theme = 'light';

  addEventListener('scroll', update, { passive: true });

  addEventListener('resize', update);
  update();
}
