(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('#navigation');
  menuButton?.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    navigation.classList.toggle('open', open);
    menuButton.querySelector('span').textContent = open ? '−' : '+';
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') {
      menuButton.click();
      menuButton.focus();
    }
  });

  const artwork = document.querySelector('.research-art');
  const captions = {
    behavior: 'How patterns of behavior shape health across a lifetime.',
    biology: 'Connecting behavioral exposures with biological pathways.',
    context: 'Understanding health within families, communities, and systems.'
  };
  document.querySelectorAll('.art-tabs button').forEach(button => {
    button.addEventListener('click', () => {
      artwork.dataset.focus = button.dataset.focus;
      document.querySelectorAll('.art-tabs button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      document.querySelector('.art-caption').textContent = captions[button.dataset.focus];
    });
  });

  const motionButton = document.querySelector('.motion-toggle');
  let motionPaused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  try { motionPaused = localStorage.getItem('portfolio-motion-paused') === 'true' || motionPaused; } catch {}
  const setMotion = () => {
    document.documentElement.classList.toggle('motion-paused', motionPaused);
    motionButton?.setAttribute('aria-pressed', String(motionPaused));
    if (motionButton) motionButton.textContent = motionPaused ? 'Resume motion' : 'Pause motion';
  };
  setMotion();
  motionButton?.addEventListener('click', () => {
    motionPaused = !motionPaused;
    try { localStorage.setItem('portfolio-motion-paused', String(motionPaused)); } catch {}
    setMotion();
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
      });
    }, { threshold: 0.05 });
    document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
  } else {
    document.querySelectorAll('.reveal').forEach(element => element.classList.add('visible'));
  }

  const progress = document.querySelector('.reading-progress');
  let pendingFrame = false;
  const updateProgress = () => {
    const range = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = `${range > 0 ? (scrollY / range) * 100 : 0}%`;
    pendingFrame = false;
  };
  addEventListener('scroll', () => {
    if (!pendingFrame) { pendingFrame = true; requestAnimationFrame(updateProgress); }
  }, { passive: true });
  addEventListener('resize', updateProgress);
  updateProgress();

  const search = document.querySelector('#publication-search');
  const year = document.querySelector('#publication-year');
  const publications = [...document.querySelectorAll('.all-publications .publication')];
  const filter = () => {
    const query = search.value.trim().toLocaleLowerCase();
    let visible = 0;
    publications.forEach(publication => {
      const match = (year.value === 'all' || publication.dataset.year === year.value) && publication.textContent.toLocaleLowerCase().includes(query);
      publication.hidden = !match;
      if (match) visible++;
    });
    document.querySelector('#publication-status').textContent = `Showing ${visible} of ${publications.length} entries`;
    document.querySelector('.no-results').hidden = visible > 0;
    updateProgress();
  };
  if (search && year) { search.addEventListener('input', filter); year.addEventListener('change', filter); filter(); }
  document.querySelector('.print-cv')?.addEventListener('click', () => window.print());
})();
