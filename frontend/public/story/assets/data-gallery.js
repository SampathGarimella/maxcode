(() => {
  const stage = document.querySelector('.data-gallery');
  if (!stage) return;
  const screen = stage.querySelector('.gallery-screen');
  const photos = [...stage.querySelectorAll('.gallery-image')];
  if (photos.length < 2) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let visible = false;
  let timer;
  let cleanup;
  let request = 0;
  const canRotate = () => visible && !document.hidden && !reducedMotion.matches;

  function schedule() {
    clearTimeout(timer);
    if (canRotate()) timer = setTimeout(advance, 4200);
    else request++;
  }

  async function advance() {
    if (!canRotate()) return;
    const ticket = ++request;
    const next = photos[(current + 1) % photos.length];
    try { await next.decode(); } catch {}
    if (ticket !== request || !canRotate()) return;
    if (!next.naturalWidth) { schedule(); return; }

    clearTimeout(cleanup);
    for (const photo of photos) photo.classList.remove('outgoing');
    const previous = photos[current];
    previous.classList.add('outgoing');
    previous.classList.remove('current');
    previous.setAttribute('aria-hidden', 'true');
    next.classList.add('current');
    next.removeAttribute('aria-hidden');
    current = (current + 1) % photos.length;
    screen.dataset.slide = next.dataset.photo;
    cleanup = setTimeout(() => previous.classList.remove('outgoing'), 1080);
    schedule();
  }

  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener('change', schedule);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .28;
      schedule();
    }, { threshold: .28 }).observe(screen);
  } else {
    visible = true;
    schedule();
  }
})();
