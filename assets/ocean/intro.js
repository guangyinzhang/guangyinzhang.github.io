(() => {
  const intro = document.querySelector('.intro');
  const scene = intro.querySelector('.scene');
  const video = scene.querySelector('video');
  const hint = scene.querySelector('.explore');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = x => Math.max(0, Math.min(1, x));
  let pending = false, progress = 0, failed = false;

  // Coalesce fast wheel input while the decoder finishes the previous seek.
  function seek() {
    if (!video.duration || video.seeking || failed || reduced.matches) return;
    const target = progress * (video.duration - 1 / 30);
    if (Math.abs(video.currentTime - target) > 1 / 65) video.currentTime = target;
  }
  function update() {
    pending = false;
    if (!intro.classList.contains('scrub')) return;
    const box = intro.getBoundingClientRect();
    progress = clamp(-box.top / Math.max(1, box.height - scene.offsetHeight));
    const t = clamp((progress - .56) / .39);
    const opacity = t * t * (3 - 2 * t);
    intro.style.setProperty('--reveal', opacity);
    intro.style.setProperty('--hint', clamp(1 - progress * 4));
    hint.inert = progress >= .25;
    seek();
  }
  function schedule() {
    if (!pending) requestAnimationFrame(update);
    pending = true;
  }
  function configure() {
    const enabled = !failed && !reduced.matches && !!video.canPlayType('video/mp4');
    intro.classList.toggle('scrub', enabled);
    if (enabled) {
      if (!video.hasAttribute('src')) {
        video.preload = 'auto';
        video.src = video.dataset.src;
      }
      update();
    } else {
      intro.style.removeProperty('--reveal');
    }
    video.hidden = !enabled;
  }
  video.addEventListener('loadedmetadata', seek);
  video.addEventListener('seeked', seek);
  video.addEventListener('error', () => { failed = true; configure(); });
  window.addEventListener('scroll', schedule, {passive: true});
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', schedule);
  reduced.addEventListener('change', configure);
  configure();
})();
