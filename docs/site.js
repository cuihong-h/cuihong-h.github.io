(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const language = document.body.dataset.language || 'en';
  const ui = {
    en: {pause:'Pause motion',resume:'Resume motion',results:(n,total)=>`Showing ${n} of ${total} entries`},
    zh: {pause:'暂停动画',resume:'继续动画',results:(n,total)=>`显示 ${n} 条，共 ${total} 条`},
    es: {pause:'Pausar animación',resume:'Reanudar animación',results:(n,total)=>`Se muestran ${n} de ${total} entradas`}
  }[language];
  document.querySelector('.language-select')?.addEventListener('change', event => {
    const selected = event.target.value;
    const name = document.body.dataset.page === 'home' ? 'index' : document.body.dataset.page;
    try { localStorage.setItem('portfolio-language', selected); } catch {}
    location.assign(`${name}${selected === 'en' ? '' : '.' + selected}.html${location.hash}`);
  });
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('#navigation');
  menuButton?.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    navigation.classList.toggle('open', open);
    menuButton.querySelector('.menu-indicator').textContent = open ? '−' : '+';
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') {
      menuButton.click();
      menuButton.focus();
    }
  });

  const artwork = document.querySelector('.research-art');
  const captions = {
    en: {
      genetic:['Genetic factors','Genetic susceptibility and its relationship with cognitive health.'],
      biological:['Biological factors','Biomarkers, inflammation, and pathways connecting exposures with health.'],
      behavioral:['Behavioral factors','Movement, substance use, and everyday health behaviors.'],
      social:['Social factors','Relationships, stigma, and the conditions that shape opportunity and care.'],
      environment:['Environmental factors','Places, communities, and contexts in which health unfolds.'],
      healthcare:['Healthcare factors','Access to services, treatment, and continuity of care.']
    },
    zh: {
      genetic:['遗传因素','遗传易感性及其与认知健康的关系。'],
      biological:['生物因素','生物标志物、炎症以及连接暴露与健康的生物通路。'],
      behavioral:['行为因素','身体活动、物质使用与日常健康行为。'],
      social:['社会因素','人际关系、污名以及影响发展机会和医疗照护的社会条件。'],
      environment:['环境因素','健康发展所处的地点、社区与生活情境。'],
      healthcare:['医疗服务因素','医疗服务可及性、治疗与连续性照护。']
    },
    es: {
      genetic:['Factores genéticos','Susceptibilidad genética y su relación con la salud cognitiva.'],
      biological:['Factores biológicos','Biomarcadores, inflamación y vías que conectan las exposiciones con la salud.'],
      behavioral:['Factores conductuales','Actividad física, consumo de sustancias y hábitos cotidianos de salud.'],
      social:['Factores sociales','Relaciones, estigma y condiciones que influyen en las oportunidades y la atención.'],
      environment:['Factores ambientales','Lugares, comunidades y contextos en los que se desarrolla la salud.'],
      healthcare:['Servicios de salud','Acceso a los servicios, tratamiento y continuidad de la atención.']
    }
  }[language];
  document.querySelectorAll('.factor-node').forEach(button => {
    button.addEventListener('click', () => {
      artwork.dataset.focus = button.dataset.factor;
      document.querySelectorAll('.factor-node').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      const [heading,description] = captions[button.dataset.factor];
      document.querySelector('.factor-description strong').textContent = heading;
      document.querySelector('.factor-description p').textContent = description;
    });
  });

  const motionButton = document.querySelector('.motion-toggle');
  let motionPaused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  try { motionPaused = localStorage.getItem('portfolio-motion-paused') === 'true' || motionPaused; } catch {}
  const setMotion = () => {
    document.documentElement.classList.toggle('motion-paused', motionPaused);
    motionButton?.setAttribute('aria-pressed', String(motionPaused));
    if (motionButton) motionButton.textContent = motionPaused ? ui.resume : ui.pause;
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
  const searchTerms = {'痴呆':'dementia','认知':'cognit','艾滋病':'hiv','艾滋':'hiv','家庭':'family','韧性':'resilience','抑郁':'depress','焦虑':'anxiety','身体活动':'physical activity','运动':'physical activity','睡眠':'sleep','营养':'nutrition','膳食':'diet','遗传':'genome','甲基化':'methylation','demencia':'dementia','cognicion':'cognit','vih':'hiv','sueno':'sleep','ansiedad':'anxiety','depresion':'depress','genetica':'genome','actividad fisica':'physical activity','nutricion':'nutrition','familia':'family','resiliencia':'resilience'};
  const filter = () => {
    const entered = search.value.trim().toLocaleLowerCase();
    const normalized = entered.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    const query = searchTerms[normalized] || entered;
    let visible = 0;
    publications.forEach(publication => {
      const match = (year.value === 'all' || publication.dataset.year === year.value) && publication.textContent.toLocaleLowerCase().includes(query);
      publication.hidden = !match;
      if (match) visible++;
    });
    document.querySelector('#publication-status').textContent = ui.results(visible,publications.length);
    document.querySelector('.no-results').hidden = visible > 0;
    updateProgress();
  };
  if (search && year) { search.addEventListener('input', filter); year.addEventListener('change', filter); filter(); }
  document.querySelector('.print-cv')?.addEventListener('click', () => window.print());
})();
