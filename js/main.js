/* Uniquebase — interações do site (menu, animações de entrada, números, cards e formulário) */
{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Menu mobile
  const burger = $('.burger'), menu = $('#menu');
  if (burger && menu) {
    burger.addEventListener('click', () => {
      const open = burger.getAttribute('aria-expanded') !== 'true';
      burger.setAttribute('aria-expanded', open);
      menu.classList.toggle('open', open);
    });
    menu.addEventListener('click', e => {
      if (e.target.closest('a')) { burger.setAttribute('aria-expanded', 'false'); menu.classList.remove('open'); }
    });
    addEventListener('keydown', e => {
      if (e.key === 'Escape' && menu.classList.contains('open')) { burger.setAttribute('aria-expanded', 'false'); menu.classList.remove('open'); burger.focus(); }
    });
  }

  // Cabeçalho mais opaco ao rolar
  const top = $('.top');
  // Some ao rolar para baixo e volta ao rolar um pouco para cima; fica visível no topo e com o menu aberto
  let lastY = scrollY, upRun = 0;
  const onScroll = () => {
    if (!top) return;
    const y = scrollY, dy = y - lastY; lastY = y;
    top.classList.toggle('scrolled', y > 20);
    const menuOpen = menu && menu.classList.contains('open');
    const focusIn = top.contains(document.activeElement) && document.activeElement !== document.body;
    if (y < 80 || menuOpen || focusIn) { top.classList.remove('hide'); upRun = 0; return; }
    if (dy > 0) { upRun = 0; if (y > 140) top.classList.add('hide'); }
    else if (dy < 0) { upRun -= dy; if (upRun > 12) top.classList.remove('hide'); }
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  top && top.addEventListener('focusin', () => top.classList.remove('hide'));

  // Entrada suave ao rolar
  const io = 'IntersectionObserver' in window && !calm ? new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }, { threshold: .12, rootMargin: '0px 0px -40px 0px' }) : null;
  for (const el of $$('.rv')) io ? io.observe(el) : el.classList.add('in');

  // Números que contam ao aparecer
  const fmt = (v, dec) => v.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  const counter = 'IntersectionObserver' in window && !calm ? new IntersectionObserver(es => {
    for (const e of es) {
      if (!e.isIntersecting) continue;
      counter.unobserve(e.target);
      const el = e.target, end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), t0 = performance.now();
      const tick = t => { const p = Math.min(1, (t - t0) / 1400), k = 1 - (1 - p) ** 3; el.textContent = fmt(end * k, dec); if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }
  }, { threshold: .6 }) : null;
  if (counter) for (const el of $$('[data-count]')) counter.observe(el);

  // Fluxo "Da venda ao Sped": a linha avança e as etapas aparecem conforme a rolagem
  const flowSec = $('.flow-sec'), flow = $('.flow');
  if (flowSec && flow) {
    const steps = $$('.fs', flow);
    const paint = p => {
      p = Math.max(0, Math.min(1, p));
      flow.style.setProperty('--p', p.toFixed(4));
      steps.forEach((s, i) => s.classList.toggle('on', p >= i / (steps.length - 1) * .92 - .02));
    };
    {
      let ticking = false;
      const update = () => {
        ticking = false;
        if (innerWidth > 860) {
          const r = flowSec.getBoundingClientRect(), run = r.height - innerHeight;
          paint(run > 0 ? -r.top / run * 1.15 : 1);
        } else {
          const r = flow.getBoundingClientRect();
          paint((innerHeight * .72 - r.top) / r.height);
        }
      };
      const ask = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
      addEventListener('scroll', ask, { passive: true });
      addEventListener('resize', ask);
      update();
    }
  }

  // Depoimentos: cada um aparece conforme a rolagem
  const casesSec = $('.cases-sec');
  if (casesSec) {
    const items = $$('.cstep', casesSec);
    const line = $('.logoline', casesSec);
    const paint = p => {
      p = Math.max(0, Math.min(1, p));
      line?.style.setProperty('--p', p.toFixed(4));
      items.forEach((el, i) => el.classList.toggle('on', p >= i / (items.length - 1) * .92 - .02));
    };
    {
      let busy = false;
      const update = () => {
        busy = false;
        if (innerWidth > 860) {
          const r = casesSec.getBoundingClientRect(), run = r.height - innerHeight;
          paint(run > 0 ? (-r.top) / run * 1.2 : 1);
        } else {
          const r = (line || casesSec).getBoundingClientRect();
          paint((innerHeight * .9 - r.top) / (innerHeight * .5));
        }
      };
      const ask = () => { if (!busy) { busy = true; requestAnimationFrame(update); } };
      addEventListener('scroll', ask, { passive: true });
      addEventListener('resize', ask);
      update();
    }
  }

  // Caminho da empresa: a linha avança e cada marco aparece conforme a rolagem
  const journey = $('.journey');
  if (journey) {
    const svg = $('.jpath', journey), track = $('.jtrack', svg), fill = $('.jfill', svg), dot = $('.jdot', svg);
    const steps = $$('.jm', journey);
    let len = 0, marks = [];
    const build = () => {
      const box = journey.getBoundingClientRect();
      const pts = steps.map(st => { const r = $('.jnode', st).getBoundingClientRect(); return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top]; });
      if (!pts.length) return;
      const narrow = innerWidth <= 760, sway = narrow ? 14 : Math.min(160, box.width * .14);
      let d = `M ${pts[0][0]} ${Math.max(0, pts[0][1] - 120)} L ${pts[0][0]} ${pts[0][1]}`;
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], my = (y0 + y1) / 2, dir = i % 2 ? 1 : -1;
        d += ` C ${x0 + sway * dir} ${y0 + (my - y0) * .6}, ${x1 - sway * dir} ${y1 - (y1 - my) * .6}, ${x1} ${y1}`;
      }
      track.setAttribute('d', d); fill.setAttribute('d', d);
      len = fill.getTotalLength();
      fill.style.strokeDasharray = len; fill.style.strokeDashoffset = len;
      // comprimento do caminho até cada marco
      marks = pts.map(([x, y]) => { let best = 0, bd = 1e9; for (let l = 0; l <= len; l += 6) { const q = fill.getPointAtLength(l), dd = (q.x - x) ** 2 + (q.y - y) ** 2; if (dd < bd) { bd = dd; best = l; } } return best; });
    };
    const paint = () => {
      if (!len) return;
      const box = journey.getBoundingClientRect();
      const target = innerHeight * (innerWidth <= 760 ? .72 : .6) - box.top;
      let l = 0;
      for (let k = 0; k <= len; k += 8) { if (fill.getPointAtLength(k).y <= target) l = k; else break; }
      // o laço anda de 8 em 8 e podia parar antes do fim; aqui o último trecho fecha certinho
      if (fill.getPointAtLength(len).y <= target) l = len;
      fill.style.strokeDashoffset = len - l;
      const q = fill.getPointAtLength(l); dot.setAttribute('cx', q.x); dot.setAttribute('cy', q.y);
      dot.style.opacity = l > 2 && l < len - 2 ? 1 : 0;
      steps.forEach((st, i) => st.classList.toggle('on', l >= Math.min(marks[i], len) - 10));
    };
    let busy = false;
    const ask = () => { if (!busy) { busy = true; requestAnimationFrame(() => { busy = false; paint(); }); } };
    const rebuild = () => { build(); paint(); };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', rebuild);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(rebuild);
    rebuild();
  }

  // Inclinação 3D das caixas dos produtos
  if (!calm && matchMedia('(hover:hover)').matches) {
    for (const card of $$('[data-tilt]')) {
      const img = $('img', card);
      if (!img) continue;
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        img.style.transform = `rotateY(${x * 22}deg) rotateX(${-y * 16}deg) translateZ(20px)`;
      });
      card.addEventListener('pointerleave', () => { img.style.transform = ''; });
    }
  }

  // Cards de clientes que viram
  for (const flip of $$('.flip[data-flip]')) {
    const front = $('.front', flip), back = $('.back', flip);
    const set = on => {
      flip.classList.toggle('on', on);
      front.setAttribute('aria-hidden', on); back.setAttribute('aria-hidden', !on);
      front.inert = on; back.inert = !on;
      $(on ? '.back button' : '.front button', flip)?.focus({ preventScroll: true });
    };
    back.setAttribute('aria-hidden', 'true'); back.inert = true;
    $('.front button', flip)?.addEventListener('click', () => set(true));
    $('.back button', flip)?.addEventListener('click', () => set(false));
  }

  // Formulário de contato: abre a conversa no WhatsApp com a mensagem pronta
  const form = $('#form-contato');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const d = Object.fromEntries(new FormData(form));
      const txt = [
        'Olá, Uniquebase! Vim pelo site.',
        `Nome: ${d.nome}`,
        d.empresa && `Empresa: ${d.empresa}`,
        d.email && `E-mail: ${d.email}`,
        d.telefone && `Telefone: ${d.telefone}`,
        d.interesse && `Interesse: ${d.interesse}`,
        d.mensagem && `Mensagem: ${d.mensagem}`
      ].filter(Boolean).join('\n');
      const url = 'https://wa.me/554497620020?text=' + encodeURIComponent(txt);
      const ok = $('#form-ok'), link = $('#form-link');
      if (link) link.href = url;
      ok?.classList.add('show');
      try { window.open(url, '_blank', 'noopener'); } catch (_) {}
      form.reset();
    });
  }

  // Ano no rodapé
  for (const el of $$('[data-year]')) el.textContent = new Date().getFullYear();
}

/* Perguntas frequentes: abre e fecha a resposta de forma suave */
(function(){
  var items=document.querySelectorAll('.faq-item');
  if(!items.length) return;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  items.forEach(function(d){
    var sum=d.querySelector('summary'), box=d.querySelector('.faq-a');
    if(!sum||!box) return;
    var busy=false;
    function done(open){
      box.style.height=''; box.style.overflow=''; busy=false; d.classList.remove('is-closing');
      if(!open) d.open=false;
      d.classList.toggle('is-open', open);
    }
    sum.addEventListener('click',function(e){
      if(reduce||!box.animate) return;
      e.preventDefault();
      if(busy) return;
      busy=true;
      if(!d.open){
        d.open=true; d.classList.add('is-open');
        var h=box.scrollHeight;
        box.style.overflow='hidden';
        var a=box.animate([{height:'0px',opacity:0},{height:h+'px',opacity:1}],{duration:380,easing:'cubic-bezier(.2,.7,.2,1)'});
        a.onfinish=function(){done(true)};
      }else{
        d.classList.remove('is-open'); d.classList.add('is-closing');
        var h2=box.offsetHeight;
        box.style.overflow='hidden';
        var b=box.animate([{height:h2+'px',opacity:1},{height:'0px',opacity:0}],{duration:300,easing:'cubic-bezier(.4,0,.2,1)'});
        b.onfinish=function(){done(false)};
      }
    });
  });
})();
