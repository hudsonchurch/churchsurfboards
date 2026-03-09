document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('.nav');
  if (nav) {
    const u = () => nav.classList.toggle('is-scrolled', window.scrollY > 50);
    window.addEventListener('scroll', u, { passive: true }); u();
  }

  const ham = document.querySelector('.nav__hamburger');
  const mob = document.querySelector('.nav__mobile-menu');
  if (ham && mob) {
    ham.addEventListener('click', () => {
      const o = ham.classList.toggle('is-open');
      mob.classList.toggle('is-open', o);
      document.body.style.overflow = o ? 'hidden' : '';
    });
    mob.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      ham.classList.remove('is-open'); mob.classList.remove('is-open');
      document.body.style.overflow = '';
    }));
  }

  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length) {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-visible'); obs.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    reveals.forEach(el => obs.observe(el));
  }

  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const t = document.querySelector(a.getAttribute('href'));
      if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
  });

  document.querySelectorAll('[data-form-handler]').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      const orig = btn.textContent;
      btn.textContent = "Sent! We'll be in touch.";
      btn.disabled = true; btn.style.opacity = '0.6';
      setTimeout(() => { btn.textContent = orig; btn.disabled = false; btn.style.opacity = '1'; form.reset(); }, 3500);
    });
  });
});
