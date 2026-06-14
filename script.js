
const topbar = document.getElementById('topbar');
const navLinks = document.getElementById('navLinks');
const mobileToggle = document.getElementById('mobileToggle');
const toast = document.getElementById('toast');
const cursorGlow = document.getElementById('cursorGlow');
const progressBar = document.getElementById('scrollProgress');
const particlesCanvas = document.getElementById('particlesCanvas');
const loader = document.getElementById('siteLoader');

const showToast = (title, note) => {
  if (!toast) return;
  toast.innerHTML = `<strong>${title}</strong><span>${note}</span>`;
  toast.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove('show'), 2800);
};

window.addEventListener('load', () => {
  setTimeout(() => loader?.classList.add('hide'), 900);
  onScroll();
});

mobileToggle?.addEventListener('click', () => {
  navLinks?.classList.toggle('open');
  mobileToggle.textContent = navLinks?.classList.contains('open') ? '✕' : '☰';
});

document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks?.classList.remove('open');
    if (mobileToggle) mobileToggle.textContent = '☰';
  });
});

document.querySelectorAll('.action-trigger').forEach(btn => {
  btn.addEventListener('click', () => showToast(btn.dataset.action || 'Действие', btn.dataset.note || 'Сценарий запущен'));
});

const animatedCounters = new WeakSet();
function animateCounters(scope) {
  if (animatedCounters.has(scope)) return;
  animatedCounters.add(scope);
  scope.querySelectorAll('.counter').forEach(counter => {
    const target = Number(counter.dataset.target || 0);
    const suffix = counter.dataset.suffix || '';
    const duration = 1700;
    const start = performance.now();
    const tick = now => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counter.textContent = `${Math.round(target * eased).toLocaleString('ru-RU')}${suffix}`;
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('show');
      if (entry.target.querySelector('.counter')) animateCounters(entry.target);
    }
  });
}, { threshold: .14 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

document.querySelectorAll('.faq-item').forEach(item => {
  item.querySelector('.faq-question')?.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
    if (!isOpen) item.classList.add('open');
  });
});

document.getElementById('contactForm')?.addEventListener('submit', e => {
  e.preventDefault();
  const name = new FormData(e.currentTarget).get('name') || 'Пользователь';
  showToast(`Спасибо, ${name}!`, 'Ваше обращение отправлено. Мы свяжемся с вами после обработки заявки.');
  e.currentTarget.reset();
});

document.querySelectorAll('[data-tabs]').forEach(group => {
  const buttons = group.querySelectorAll('[data-tab-btn]');
  const panels = group.querySelectorAll('[data-tab-panel]');
  buttons.forEach(btn => btn.addEventListener('click', () => {
    const target = btn.dataset.tabBtn;
    buttons.forEach(b => b.classList.toggle('active', b === btn));
    panels.forEach(panel => panel.classList.toggle('active', panel.dataset.tabPanel === target));
  }));
});

document.querySelectorAll('[data-filter-group]').forEach(group => {
  const chips = group.querySelectorAll('.chip');
  const rows = group.querySelectorAll('[data-filter-item]');
  chips.forEach(chip => chip.addEventListener('click', () => {
    const key = chip.dataset.filter;
    chips.forEach(c => c.classList.toggle('active', c === chip));
    rows.forEach(row => {
      row.style.display = key === 'all' || (row.dataset.filterItem || '').includes(key) ? '' : 'none';
    });
  }));
});

const tiltCards = document.querySelectorAll('.tilt');
tiltCards.forEach(card => {
  let parallaxY = 0;
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (py - .5) * -10;
    const ry = (px - .5) * 12;
    card.style.transform = `perspective(1200px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(${parallaxY}px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = `perspective(1200px) rotateX(0deg) rotateY(0deg) translateY(${parallaxY}px)`;
  });
  card._setParallax = y => {
    parallaxY = y;
    card.style.transform = `perspective(1200px) rotateX(0deg) rotateY(0deg) translateY(${parallaxY}px)`;
  };
});

window.addEventListener('mousemove', e => {
  if (cursorGlow) cursorGlow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
});

function syncActiveNav() {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href') || '';
    const pagePart = href.split('#')[0] || page;
    let active = pagePart === page && !href.includes('#');
    if (href.includes('#') && pagePart === page) {
      const id = href.split('#')[1];
      const section = document.getElementById(id);
      if (section) {
        const rect = section.getBoundingClientRect();
        active = rect.top <= 150 && rect.bottom >= 150;
      }
    }
    a.classList.toggle('active', active);
  });
}

function onScroll() {
  if (topbar) topbar.classList.toggle('scrolled', window.scrollY > 10);
  if (progressBar) {
    const max = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    progressBar.style.width = `${max > 0 ? window.scrollY / max * 100 : 0}%`;
  }
  syncActiveNav();
  document.querySelectorAll('[data-parallax]').forEach(el => {
    const speed = parseFloat(el.dataset.parallax || '0.05');
    const rect = el.getBoundingClientRect();
    const delta = (window.innerHeight / 2 - rect.top) * speed;
    const y = Math.max(-28, Math.min(28, delta));
    if (typeof el._setParallax === 'function') el._setParallax(y);
    else el.style.transform = `translateY(${y}px)`;
  });
}
window.addEventListener('scroll', onScroll, { passive: true });

function initParticles() {
  if (!particlesCanvas) return;
  const ctx = particlesCanvas.getContext('2d');
  let particles = [];
  let w = 0;
  let h = 0;

  const resize = () => {
    const dpr = window.devicePixelRatio || 1;
    w = window.innerWidth;
    h = window.innerHeight;
    particlesCanvas.width = w * dpr;
    particlesCanvas.height = h * dpr;
    particlesCanvas.style.width = `${w}px`;
    particlesCanvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.max(32, Math.floor(w / 42));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 2.6 + .7,
      vx: (Math.random() - .5) * .26,
      vy: (Math.random() - .5) * .26,
      tint: Math.random()
    }));
  };
  resize();
  window.addEventListener('resize', resize);

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < -10) p.x = w + 10; if (p.x > w + 10) p.x = -10;
      if (p.y < -10) p.y = h + 10; if (p.y > h + 10) p.y = -10;

      const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 8);
      glow.addColorStop(0, p.tint > .5 ? 'rgba(57,185,255,0.18)' : 'rgba(255,139,56,0.16)');
      glow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = p.tint > .5 ? 'rgba(47,128,255,0.22)' : 'rgba(255,139,56,0.18)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.strokeStyle = `rgba(57,185,255,${0.06 * (1 - dist / 120)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  };
  draw();
}
initParticles();

setInterval(() => {
  document.querySelectorAll('.pulse-card, .city-list-card, .news-card-light').forEach((el, index) => {
    setTimeout(() => el.classList.toggle('soft-active'), index * 90);
  });
}, 2400);


// Cabinet page support
const altHeader = document.querySelector('.site-header');
const altProgressBar = document.querySelector('.progress-bar');
const altParticlesLayer = document.querySelector('.energy-particles');
const altLoader = document.querySelector('.loader');

function initAltParticles() {
  if (!altParticlesLayer || altParticlesLayer.querySelector('canvas')) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'particles-canvas';
  altParticlesLayer.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  let particles = [];
  let w = 0;
  let h = 0;

  const resize = () => {
    const dpr = window.devicePixelRatio || 1;
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.max(28, Math.floor(w / 46));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 2.6 + .7,
      vx: (Math.random() - .5) * .26,
      vy: (Math.random() - .5) * .26,
      tint: Math.random()
    }));
  };

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < -10) p.x = w + 10; if (p.x > w + 10) p.x = -10;
      if (p.y < -10) p.y = h + 10; if (p.y > h + 10) p.y = -10;
      const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 8);
      glow.addColorStop(0, p.tint > .5 ? 'rgba(57,185,255,0.18)' : 'rgba(255,139,56,0.16)');
      glow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = p.tint > .5 ? 'rgba(47,128,255,0.22)' : 'rgba(255,139,56,0.18)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(draw);
  };

  resize();
  window.addEventListener('resize', resize);
  draw();
}

function syncCabinetChrome() {
  if (altHeader) altHeader.classList.toggle('scrolled', window.scrollY > 10);
  if (altProgressBar) {
    const max = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    altProgressBar.style.width = `${max > 0 ? window.scrollY / max * 100 : 0}%`;
  }
}

function initCabinet() {
  const loginForm = document.getElementById('loginForm');
  const readingForm = document.getElementById('readingForm');
  const loginSection = document.getElementById('cabinetLogin');
  const appSection = document.getElementById('cabinetApp');

  loginForm?.addEventListener('submit', e => {
    e.preventDefault();
    if (loginSection) loginSection.style.display = 'none';
    if (appSection) appSection.style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Добро пожаловать!', 'Личный кабинет открыт: баланс, начисления и показания доступны ниже.');
  });

  readingForm?.addEventListener('submit', e => {
    e.preventDefault();
    showToast('Показания отправлены', 'Данные успешно сохранены в системе.');
    e.currentTarget.reset();
  });

  initAltParticles();
  syncCabinetChrome();
}

window.addEventListener('load', () => {
  setTimeout(() => altLoader?.classList.add('hide'), 900);
  syncCabinetChrome();
});
window.addEventListener('scroll', syncCabinetChrome, { passive: true });
initCabinet();
