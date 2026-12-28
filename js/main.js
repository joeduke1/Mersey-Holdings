import { initNavigation } from './navigation.js';
import { initReveal } from './reveal.js';
import { initCookies } from './cookies.js';

const features = {
  '#hero-film': () => import('./hero-film.js'),
  '#clients': () => import('./client-tabs.js'),
  '#time': () => import('./day-night.js'),
  '#house': () => import('./lift.js'),
  '#voyage': () => import('./voyage.js'),
  '#globe': () => import('./globe.js'),
  '#desk': () => import('./desk.js'),
  '#contact-form': () => import('./contact-form.js'),
};

initNavigation();
initReveal();
initCookies();

for (const [selector, load] of Object.entries(features)) {
  const el = document.querySelector(selector);
  if (el) load().then(({ init }) => init(el));
}
