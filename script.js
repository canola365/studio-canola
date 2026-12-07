// Marca que o JS está ativo (o CSS só esconde .reveal nesse caso)
document.documentElement.classList.add('js');

// Header: sombra ao rolar
const header = document.querySelector('.site-header');
const waFloat = document.querySelector('.wa-float');
const btnTopo = document.querySelector('.topo-btn');

const onScroll = () => {
  header.classList.toggle('scrolled', window.scrollY > 8);
  if (waFloat) waFloat.classList.toggle('show', window.scrollY > window.innerHeight * 0.7);
  if (btnTopo) btnTopo.classList.toggle('show', window.scrollY > 500);
};

onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

// Botao voltar ao topo
if (btnTopo) {
  btnTopo.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// Menu mobile
const nav = document.getElementById('nav');
const menuBtn = document.querySelector('.menu-btn');

if (menuBtn && nav) {
  menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      nav.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.focus();
    }
  });
}

// Animação de entrada
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const items = document.querySelectorAll('.reveal');

if (reduceMotion || !('IntersectionObserver' in window)) {
  items.forEach((el) => el.classList.add('in'));
} else {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );
  items.forEach((el) => io.observe(el));
}

// Ano no rodapé
const ano = document.getElementById('ano');
if (ano) ano.textContent = new Date().getFullYear();

// ---------------------------------------------------------------
// Som discreto de interface (hover e clique)
// ---------------------------------------------------------------
(() => {
  const CHAVE = 'studio-canola-som';
  const botao = document.getElementById('som-toggle');
  const lerPref = () => {
    try { return localStorage.getItem(CHAVE); } catch (e) { return null; }
  };
  const salvarPref = (valor) => {
    try { localStorage.setItem(CHAVE, valor); } catch (e) { /* ignora */ }
  };
  let ligado = lerPref() !== 'off';
  let ctx = null;
  let ultimoHover = 0;

  const audioCtx = () => {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  };

  const tom = (freq, duracao, volume, tipo = 'sine', atraso = 0) => {
    const c = audioCtx();
    if (!c) return;
    const t0 = c.currentTime + atraso;
    const osc = c.createOscillator();
    const ganho = c.createGain();
    osc.type = tipo;
    osc.frequency.setValueAtTime(freq, t0);
    ganho.gain.setValueAtTime(0.0001, t0);
    ganho.gain.linearRampToValueAtTime(volume, t0 + 0.008);
    ganho.gain.exponentialRampToValueAtTime(0.0001, t0 + duracao);
    osc.connect(ganho).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + duracao + 0.02);
  };

  const hoverSom = () => {
    if (!ligado) return;
    const agora = performance.now();
    if (agora - ultimoHover < 90) return;
    ultimoHover = agora;
    tom(1240, 0.045, 0.016, 'sine');
  };

  const clickSom = () => {
    if (!ligado) return;
    tom(560, 0.06, 0.028, 'triangle');
    tom(840, 0.08, 0.018, 'sine', 0.035);
  };

  const alvoHover = 'a, button, .card, .pack, .brand-card, .shot, .hq, .wa-float';
  const alvoClick = 'a, button, .card, .pack, .brand-card, .shot, .hq, .wa-float, .menu-btn';

  document.addEventListener(
    'mouseover',
    (e) => {
      if (e.target.closest && e.target.closest(alvoHover)) hoverSom();
    },
    { passive: true }
  );

  document.addEventListener('click', (e) => {
    if (!e.target.closest) return;
    if (e.target.closest('#som-toggle')) return;
    if (e.target.closest(alvoClick)) clickSom();
  });

  // Desbloqueia o áudio no primeiro gesto do usuário (política dos navegadores)
  const desbloquear = () => {
    audioCtx();
    window.removeEventListener('pointerdown', desbloquear);
    window.removeEventListener('keydown', desbloquear);
  };
  window.addEventListener('pointerdown', desbloquear, { once: true });
  window.addEventListener('keydown', desbloquear, { once: true });

  const atualizarBotao = () => {
    if (!botao) return;
    botao.setAttribute('aria-pressed', String(ligado));
    botao.querySelector('.som-label').textContent = ligado ? 'Som ligado' : 'Som desligado';
    botao.querySelector('.som-ico').textContent = ligado ? '🔊' : '🔇';
  };

  if (botao) {
    botao.addEventListener('click', () => {
      ligado = !ligado;
      salvarPref(ligado ? 'on' : 'off');
      atualizarBotao();
      if (ligado) clickSom();
    });
  }

  atualizarBotao();
})();

// ---------------------------------------------------------------
// Zoom de imagem (abre ampliada no centro da tela)
// ---------------------------------------------------------------
(() => {
  const box = document.getElementById('lightbox');
  const img = document.getElementById('lightbox-img');
  if (!box || !img) return;

  const botaoFechar = box.querySelector('.lightbox-close');
  const seletor = '.shot img, .brand-card img, .hq img, .about-photo, .live-grid img';
  let ultimoFoco = null;

  const abrir = (origem) => {
    ultimoFoco = document.activeElement;
    img.src = origem.currentSrc || origem.src;
    img.alt = origem.alt || '';
    box.hidden = false;
    requestAnimationFrame(() => box.classList.add('aberto'));
    document.body.style.overflow = 'hidden';
    botaoFechar.focus();
  };

  const fechar = () => {
    box.classList.remove('aberto');
    document.body.style.overflow = '';
    window.setTimeout(() => {
      box.hidden = true;
      img.removeAttribute('src');
    }, 200);
    if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
  };

  document.addEventListener('click', (e) => {
    if (!e.target.closest) return;
    const alvo = e.target.closest(seletor);
    if (!alvo) return;
    e.preventDefault();
    abrir(alvo);
  });

  box.addEventListener('click', (e) => {
    if (e.target === box || e.target === img) fechar();
  });

  botaoFechar.addEventListener('click', fechar);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !box.hidden) fechar();
  });
})();
