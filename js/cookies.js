import { $ } from './utils.js';

const GA_ID = 'G-MKKBDGB35Z';
const KEY = 'mh-analytics';

const store = {
  get() {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  },
  set(value) {
    try {
      localStorage.setItem(KEY, value);
    } catch {
      return;
    }
  },
};

function loadAnalytics() {
  if (document.getElementById('ga')) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    dataLayer.push(arguments);
  };
  gtag('js', new Date());
  gtag('config', GA_ID);

  const script = document.createElement('script');
  script.id = 'ga';
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.append(script);
}

function clearAnalytics() {
  window[`ga-disable-${GA_ID}`] = true;
  const domain = location.hostname.replace(/^www\./, '');

  document.cookie
    .split('; ')
    .map((cookie) => cookie.split('=')[0])
    .filter((name) => name.startsWith('_ga'))
    .forEach((name) => {
      document.cookie = `${name}=; Max-Age=0; path=/`;
      document.cookie = `${name}=; Max-Age=0; path=/; domain=.${domain}`;
    });
}

export function initCookies() {
  const bar = $('#cookie-bar');
  const toggle = $('#ga-switch');
  const saved = store.get();

  const reserveSpace = () => document.body.style.setProperty('--bar-space', `${bar.offsetHeight}px`);

  const save = (allowed) => {
    const before = store.get();
    store.set(allowed ? 'yes' : 'no');
    toggle.checked = allowed;
    bar.hidden = true;
    reserveSpace();
    if (allowed) loadAnalytics();
    else if (before === 'yes') clearAnalytics();
  };

  document.addEventListener('click', (e) => {
    const button = e.target.closest('[data-consent]');
    if (!button) return;
    const { consent } = button.dataset;
    save(consent === 'save' ? toggle.checked : consent === 'yes');
    button.closest('dialog')?.close();
    if (document.activeElement === document.body) $('.legal-links a').focus({ preventScroll: true });
  });

  addEventListener('resize', reserveSpace);

  toggle.checked = saved === 'yes';
  if (saved === 'yes') loadAnalytics();
  if (saved) return;

  const ask = () => {
    if ($('#hero-film') && scrollY < innerHeight * 0.6) return;
    removeEventListener('scroll', ask);
    if (!store.get()) bar.hidden = false;
    reserveSpace();
  };

  addEventListener('scroll', ask, { passive: true });
  setTimeout(ask, 1200);
}
