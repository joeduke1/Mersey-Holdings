import { $ } from './utils.js';

function initHeader() {
  const header = $('[data-header]');
  let last = 0;

  const onScroll = () => {
    const y = scrollY;
    header.toggleAttribute('data-scrolled', y > 8);
    if (Math.abs(y - last) <= 6) return;
    header.toggleAttribute('data-hidden', y > last && y > 500);
    last = y;
  };

  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

function initDialogs() {
  let backdrop = null;

  document.addEventListener('pointerdown', (e) => {
    backdrop = e.target.nodeName === 'DIALOG' ? e.target : null;
  });

  document.addEventListener('click', (e) => {
    if (backdrop && e.target === backdrop) return backdrop.close();

    const opener = e.target.closest('[data-dialog-open]');
    if (opener) {
      const dialog = document.getElementById(opener.dataset.dialogOpen);
      if (!dialog.open) dialog.showModal();
      return;
    }
    e.target.closest('[data-dialog-close]')?.closest('dialog').close();
  });
}

export function initNavigation() {
  initHeader();
  initDialogs();
}
