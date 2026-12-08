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

  // Carousels: arrows, keyboard, counter, hide arrows at the ends
  document.querySelectorAll('.b-strip').forEach(box => {
    const strip = box.querySelector('.strip');
    const items = [...strip.children];
    const count = box.querySelector('.strip-count');
    const current = () => {
      const x = strip.scrollLeft;
      let best = 0;
      items.forEach((li, i) => { if (Math.abs(li.offsetLeft - strip.offsetLeft - x) < Math.abs(items[best].offsetLeft - strip.offsetLeft - x)) best = i; });
      if (x + strip.clientWidth >= strip.scrollWidth - 4) best = items.length - 1;
      return best;
    };
    const go = i => {
      i = Math.max(0, Math.min(items.length - 1, i));
      strip.scrollTo({ left: items[i].offsetLeft - strip.offsetLeft, behavior: 'smooth' });
    };
    const update = () => {
      const i = current();
      count.textContent = `${i + 1} / ${items.length}`;
      box.querySelectorAll('[data-dir="-1"]').forEach(b => b.toggleAttribute('data-end', i === 0));
      box.querySelectorAll('[data-dir="1"]').forEach(b => b.toggleAttribute('data-end', i === items.length - 1));
    };
    box.querySelectorAll('[data-dir]').forEach(b => b.addEventListener('click', () => go(current() + +b.dataset.dir)));
    strip.addEventListener('keydown', ev => {
      if (ev.key === 'ArrowRight') { ev.preventDefault(); go(current() + 1); }
      if (ev.key === 'ArrowLeft') { ev.preventDefault(); go(current() - 1); }
    });
    let t; strip.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(update, 60); }, { passive: true });
    addEventListener('resize', update);
    strip.addEventListener('load', update, true);
    addEventListener('load', update);
    update();
  });

  // Cycles: crossfade every 3s, only while on screen; pause button; still for "reduce motion"
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.b-cycle').forEach(fig => {
    const box = fig.querySelector('.cycle');
    const frames = [...box.children];
    const btn = fig.querySelector('.cycle-toggle');
    if (frames.length < 2) { btn.remove(); return; }
    let i = 0, timer = null, visible = false, paused = calm;
    box.classList.add('ready'); frames[0].classList.add('on');
    const step = () => { frames[i].classList.remove('on'); i = (i + 1) % frames.length; frames[i].classList.add('on'); };
    const sync = () => {
      clearInterval(timer); timer = null;
      if (visible && !paused) timer = setInterval(step, 3000);
      btn.setAttribute('aria-pressed', paused);
      btn.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
    };
    btn.addEventListener('click', () => { paused = !paused; sync(); });
    // load later frames once the first is in view, so the swap never shows a blank
    const warm = () => frames.forEach(f => f.querySelectorAll('img[loading=lazy]').forEach(im => im.loading = 'eager'));
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => es.forEach(en => { visible = en.isIntersecting; if (visible) warm(); sync(); }), { rootMargin: '200px' }).observe(fig);
    } else { visible = true; warm(); sync(); }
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
