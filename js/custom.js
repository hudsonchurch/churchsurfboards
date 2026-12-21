document.addEventListener('DOMContentLoaded', () => {
  const builder = document.getElementById('dim-builder');
  const advancedWrap = document.getElementById('advanced-builder-wrap');
  const showAdvancedBtn = document.getElementById('show-advanced-btn');

  if (showAdvancedBtn && advancedWrap) {
    const modeTitle = document.getElementById('custom-mode-title');
    const modeText = document.getElementById('custom-mode-text');

    const setMode = (isAdvanced, shouldScroll = false) => {
      advancedWrap.classList.toggle('is-hidden', !isAdvanced);
      advancedWrap.setAttribute('aria-hidden', isAdvanced ? 'false' : 'true');
      showAdvancedBtn.textContent = isAdvanced ? 'Hide Advanced Toggle' : 'Open Advanced Toggle';

      if (modeTitle) modeTitle.textContent = isAdvanced ? 'Advanced options are open' : 'Keep it simple by default';
      if (modeText) modeText.textContent = isAdvanced
        ? 'The full shaping controls are open now. Hide them any time if you want to go back to the simple form.'
        : 'Just fill out the basic board info and your notes below. If you want to spec every detail, open the advanced toggle.';

      if (shouldScroll) {
        if (isAdvanced) {
          advancedWrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          showAdvancedBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    };

    let isAdvanced = false;
    setMode(isAdvanced, false);

    showAdvancedBtn.addEventListener('click', () => {
      isAdvanced = !isAdvanced;
      setMode(isAdvanced, true);
    });
  }

  if (!builder) return;

  const state = {};

  function parseFI(s) { const m = s.match(/(\d+)'(\d+)/); return m ? parseInt(m[1]) * 12 + parseInt(m[2]) : null; }

  function calcVolume() {
    if (!state.length || !state.width || !state.thickness) return null;
    const l = parseFI(state.length), w = parseFloat(state.width), t = parseFloat(state.thickness);
    if (!l || !w || !t) return null;
    return Math.round((l * w * t * (l > 72 ? 0.58 : 0.55) / 61.024) * 10) / 10;
  }

  function updateVolume() {
    const el = document.getElementById('volume-value');
    if (!el) return;
    const v = calcVolume();
    el.textContent = v ? v + 'L' : '-';
    el.closest('.volume-display').style.opacity = v ? '1' : '0.4';
  }

  // Dimension button selection
  builder.addEventListener('click', e => {
    const btn = e.target.closest('.dim-btn');
    if (!btn) return;
    const g = btn.dataset.group, v = btn.dataset.value;
    if (!g || !v) return;
    state[g] = v;
    btn.closest('.dim-group').querySelectorAll('.dim-btn').forEach(b => b.classList.remove('is-selected'));
    btn.classList.add('is-selected');
    updateVolume();
  });

  // Info panel toggle
  document.querySelectorAll('.info-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      const panel = btn.closest('.dim-group').querySelector('.info-panel');
      if (!panel) return;
      const isOpen = panel.classList.toggle('is-open');
      btn.classList.toggle('is-open', isOpen);
      // Close other panels
      document.querySelectorAll('.info-panel.is-open').forEach(p => {
        if (p !== panel) { p.classList.remove('is-open'); p.closest('.dim-group').querySelector('.info-btn').classList.remove('is-open'); }
      });
    });
  });

  updateVolume();
});
