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

  const collectFormFields = (form) => {
    const fields = {};
    form.querySelectorAll('input, textarea, select').forEach(el => {
      if (!el.id && !el.name) return;
      if ((el.type === 'checkbox' || el.type === 'radio') && !el.checked) return;
      const label = form.querySelector(`label[for="${el.id}"]`);
      const key = (label?.textContent || el.name || el.id || '').replace(/\*/g, '').trim();
      if (!key) return;
      fields[key] = el.value?.trim?.() ?? el.value;
    });

    // Include custom builder choices from selected dimension buttons
    if (form.id === 'custom-form') {
      form.querySelectorAll('.dim-btn.is-selected').forEach(btn => {
        const group = btn.dataset.group;
        const value = btn.dataset.value;
        if (group && value) fields[`Builder - ${group}`] = value;
      });
      const volume = document.getElementById('volume-value')?.textContent?.trim();
      if (volume && volume !== '—') fields['Estimated volume'] = volume;
    }

    return fields;
  };

  document.querySelectorAll('[data-form-handler]').forEach(form => {
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      if (!btn) return;

      const orig = btn.textContent;
      btn.textContent = 'Sending...';
      btn.disabled = true;
      btn.style.opacity = '0.6';

      try {
        const fields = collectFormFields(form);
        const formType = form.id || form.dataset.formType || 'contact';
        const payload = JSON.stringify({ formType, page: window.location.pathname, fields });

        const trySend = (url) => fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload
        });

        let resp = await trySend('/api/send-email');
        if (resp.status === 404) resp = await trySend('/.netlify/functions/send-email');

        if (!resp.ok) {
          let msg = `Failed to send (${resp.status})`;
          try {
            const data = await resp.json();
            if (data?.error) msg = `${data.error} (${resp.status})`;
          } catch {
            try { const t = await resp.text(); if (t) msg = `${t.slice(0,120)} (${resp.status})`; } catch {}
          }
          if (resp.status === 404) msg = 'Email endpoint not deployed (404). Deploy on Netlify with Functions enabled.';
          throw new Error(msg);
        }

        btn.textContent = "Sent! We'll be in touch.";
        form.reset();
        form.querySelectorAll('.dim-btn.is-selected').forEach(b => b.classList.remove('is-selected'));
      } catch (err) {
        btn.textContent = `Send failed: ${err.message}`;
      }

      setTimeout(() => {
        btn.textContent = orig;
        btn.disabled = false;
        btn.style.opacity = '1';
      }, 3500);
    });
  });

});
