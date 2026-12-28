import { $, $$ } from './utils.js';

const KEYS = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

export function init(root) {
  const tabs = $$('[data-tab]', root);
  const panels = tabs.map((tab) => $(tab.hash));

  const select = (index) => {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', i === index);
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].inert = i !== index;
    });
  };

  const open = (index) => {
    select(index);
    tabs[index].focus();
    const picture = $('[data-wipe]', panels[index]);
    picture.removeAttribute('data-in');
    requestAnimationFrame(() => requestAnimationFrame(() => picture.setAttribute('data-in', '')));
  };

  root.classList.add('tabbed');
  $('.client-nav', root).setAttribute('role', 'tablist');

  tabs.forEach((tab, i) => {
    const panel = panels[i];
    tab.id = `tab-${panel.id}`;
    tab.parentNode.setAttribute('role', 'presentation');
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);

    tab.addEventListener('click', (e) => {
      e.preventDefault();
      open(i);
    });
    tab.addEventListener('keydown', (e) => {
      if (!KEYS[e.key]) return;
      e.preventDefault();
      open((i + KEYS[e.key] + tabs.length) % tabs.length);
    });
  });

  select(0);
}
