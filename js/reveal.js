import { $$, calm } from './utils.js';

function splitWords(heading) {
  let i = 0;
  const nodes = [...heading.childNodes, ...$$('.keep', heading).flatMap((el) => [...el.childNodes])];

  nodes
    .filter((node) => node.nodeType === Node.TEXT_NODE)
    .forEach((node) => {
      const parts = node.textContent.split(/(\s+)/).filter(Boolean);
      node.replaceWith(
        ...parts.map((part) => {
          if (!part.trim()) return ' ';
          const outer = document.createElement('span');
          const inner = document.createElement('span');
          outer.className = 'w';
          inner.textContent = part;
          inner.style.setProperty('--i', i++);
          outer.append(inner);
          return outer;
        }),
      );
    });
}

function show(el) {
  const done = () => {
    el.setAttribute('data-in', '');
    $$('[data-count]', el).forEach(countUp);
  };
  const img = el.matches('[data-wipe]') && el.querySelector('img');
  if (!img) return done();
  img.loading = 'eager';
  img.decode().then(done, done);
}

function countUp(el) {
  const text = el.textContent;
  const [, prefix, num, suffix] = text.match(/^(\D*)([\d.]+)(.*)$/);
  const decimals = (num.split('.')[1] || '').length;
  const start = performance.now();

  const tick = (now) => {
    const t = Math.min(1, Math.max(0, now - start) / 1400);
    if (t === 1) {
      el.textContent = text;
      return;
    }
    el.textContent = prefix + (num * (1 - (1 - t) ** 3)).toFixed(decimals) + suffix;
    requestAnimationFrame(tick);
  };
  tick(start);
}

export function initReveal() {
  $$('[data-lines]').forEach(splitWords);
  if (calm) return;

  document.documentElement.classList.add('js');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
        observer.unobserve(entry.target);
        show(entry.target);
      });
    },
    { rootMargin: '0px 0px -8% 0px' },
  );

  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      $$('[data-lines], [data-wipe], [data-step]').forEach((el) => observer.observe(el));
    }),
  );
}
