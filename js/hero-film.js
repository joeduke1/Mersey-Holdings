import { $, calm } from './utils.js';

export function init(film) {
  const button = $('#hero-pause');
  const label = () => {
    button.textContent = film.paused ? 'Play film' : 'Pause film';
  };

  button.hidden = false;
  button.addEventListener('click', () => (film.paused ? film.play() : film.pause()));
  film.addEventListener('play', label);
  film.addEventListener('pause', label);
  if (!calm) film.play().catch(label);
  label();
}
