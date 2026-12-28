export const $ = (selector, scope = document) => scope.querySelector(selector);
export const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const clamp = (n, min = 0, max = 1) => Math.max(min, Math.min(max, n));

export const setCurrent = (links, index) =>
  links.forEach((a, i) =>
    i === index ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'),
  );
