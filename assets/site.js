{
  // Vimeo: load the player only when someone clicks play (faster pages, no tracking until then)
  document.querySelectorAll('.vimeo').forEach(btn => {
    btn.addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = `https://player.vimeo.com/video/${btn.dataset.vimeo}?autoplay=1&dnt=1`;
      f.allow = 'autoplay; fullscreen; picture-in-picture';
      f.allowFullscreen = true;
      f.title = btn.getAttribute('aria-label') || 'Video';
      btn.replaceWith(f);
    });
  });

  // Swipe strips: arrow buttons and keyboard
  document.querySelectorAll('.b-strip').forEach(box => {
    const strip = box.querySelector('.strip');
    const go = dir => {
      const step = strip.querySelector('li')?.getBoundingClientRect().width || strip.clientWidth;
      strip.scrollBy({ left: dir * step, behavior: 'smooth' });
    };
    box.querySelectorAll('[data-dir]').forEach(b => b.addEventListener('click', () => go(+b.dataset.dir)));
    strip.addEventListener('keydown', ev => {
      if (ev.key === 'ArrowRight') { ev.preventDefault(); go(1); }
      if (ev.key === 'ArrowLeft') { ev.preventDefault(); go(-1); }
    });
  });

  // Looping clips (converted GIFs): respect "reduce motion", only play when on screen
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const loops = document.querySelectorAll('video.loop');
  if (still.matches) loops.forEach(v => { v.removeAttribute('autoplay'); v.pause(); v.controls = true; });
  else if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(en => en.isIntersecting ? en.target.play().catch(() => {}) : en.target.pause()));
    loops.forEach(v => io.observe(v));
  }

  // Preview only: captions toggle and unbuilt tiles
  const t = document.querySelector('.preview-toggle');
  if (t) t.addEventListener('click', () => {
    const on = document.body.classList.toggle('captions');
    t.setAttribute('aria-pressed', on);
    t.textContent = `Captions: ${on ? 'on' : 'off'}`;
  });
  document.querySelectorAll('[data-unbuilt]').forEach(a => a.addEventListener('click', ev => ev.preventDefault()));
}
