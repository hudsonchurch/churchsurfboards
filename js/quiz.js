document.addEventListener('DOMContentLoaded', () => {
  const quiz = document.getElementById('quiz');
  if (!quiz) return;

  const BOARDS = {
    backpaddler: {
      name: 'The Backpaddler 2000',
      type: 'Mid-Length · Twin Pin · Channel Bottom',
      tagline: 'Paddle power meets hold. Gets you into everything, and keeps you there.',
      dims: '6\'6" × 21" × 2.75" · 42L',
      price: '$1,050',
      description: 'The Backpaddler 2000 is built for surfers who are tired of missing waves. The mid-length outline gives you serious paddle power, the twin fins keep it loose and skatey through turns, and the channel bottom locks in when the face steepens. Pin tail holds its line on bigger days without sacrificing glide on small ones.',
      image: './media/Retro%20surfboard.png',
      stock: true
    },
    tarpon: {
      name: 'The Tarpon',
      type: 'Mid-Length · Squash Thruster',
      tagline: 'One board. Every condition. No excuses.',
      dims: '6\'4" × 20.5" × 2.625" · 38L',
      price: '$950',
      description: 'The Tarpon is your do-everything mid-length. The thruster setup gives you control and drive off the bottom, while the squash tail releases clean through cutbacks. Wide enough to paddle well, refined enough to surf hard. The board for surfers who want one shape that handles whatever the ocean throws at them.',
      image: './media/Gemini_Generated_Image_qdon4qqdon4qqdon%20(1).png',
      stock: true
    },
    fish: {
      name: 'The Fish',
      type: 'Retro Fish · Twin Keel',
      tagline: 'Speed, glide, and that feeling you forgot surfing could give you.',
      dims: '5\'8" × 21" × 2.5" · 34L',
      price: '$900',
      description: 'Short, wide, fast. Pure fun, designed for waist-to-head-high surf where you want to fly across open faces and snap off the lip without thinking about it. Twin keel fins generate effortless speed, and the swallowtail keeps it lively. You\'ll catch more waves than anyone in the lineup.',
      image: './media/Retro%20surfboard.png',
      stock: true
    },
    custom: {
      name: 'A Custom Church\'s',
      type: 'Shaped for You',
      tagline: 'When none of the above fits, we build exactly what does.',
      dims: 'Your dimensions',
      price: 'Starting at $800',
      description: 'Your waves. Your body. Your style. A custom Church\'s board starts with a conversation about how you surf and what you want to feel. We\'ll dial in the shape, volume, and fins together, and you\'ll get a board that\'s yours from the first paddle.',
      image: './media/Retro%20surfboard.png',
      stock: false
    }
  };

  const S = {
    q1: { '1-3': { backpaddler: 3, tarpon: 1, fish: 1 }, '3-7': { tarpon: 2, fish: 2, backpaddler: 1 }, '7+': { fish: 2, tarpon: 2, custom: 1 } },
    q2: { 'few': { backpaddler: 3, tarpon: 2 }, 'month': { backpaddler: 2, tarpon: 2, fish: 1 }, 'week': { tarpon: 2, fish: 2, backpaddler: 1 }, '4-5': { fish: 3, tarpon: 1, custom: 1 } },
    q3: { 'mushy': { backpaddler: 3, fish: 2, tarpon: 1 }, 'average': { tarpon: 3, fish: 1, backpaddler: 1 }, 'punchy': { tarpon: 2, fish: 2, custom: 1 }, 'varies': { tarpon: 3, backpaddler: 1, custom: 1 } },
    q4: { 'missing': { backpaddler: 3, tarpon: 2 }, 'perfect': { tarpon: 3, backpaddler: 1 }, 'twitchy': { backpaddler: 2, tarpon: 2, fish: 1 }, 'different': { fish: 2, custom: 2, tarpon: 1 } },
    q5: { 'waves': { backpaddler: 3, fish: 2 }, 'flow': { fish: 3, backpaddler: 1, tarpon: 1 }, 'versatile': { tarpon: 3, backpaddler: 1 }, 'style': { fish: 2, custom: 2, backpaddler: 1 } },
    q7: { 'under700': { fish: 1, tarpon: 1 }, '700-1000': { fish: 2, tarpon: 2, backpaddler: 1 }, '1000+': { backpaddler: 2, custom: 2, tarpon: 1 } },
    q8: { 'catch': { backpaddler: 3, tarpon: 1, fish: 1 }, 'fast': { fish: 3, tarpon: 1 }, 'look': { fish: 2, custom: 2 }, 'right': { tarpon: 2, backpaddler: 1, custom: 2 } }
  };

  let current = 0;
  const answers = {};
  const TOTAL = 8;

  function show(idx) {
    quiz.querySelectorAll('.quiz-question,.quiz-intraquiz,.quiz-result').forEach(el => el.classList.remove('is-active'));
    if (idx === 3) { const i = document.getElementById('quiz-intraquiz'); if (i) i.classList.add('is-active'); }
    const q = document.getElementById('q' + (idx + 1));
    if (q) { q.classList.add('is-active'); q.style.animation = 'none'; q.offsetHeight; q.style.animation = ''; }
    current = idx;
    document.querySelectorAll('.quiz-progress__bar').forEach((b, i) => {
      b.classList.toggle('is-complete', i < current);
      b.classList.toggle('is-active', i === current);
    });
  }

  function pick(qKey, val, btn) {
    answers[qKey] = val;
    btn.closest('.quiz-options').querySelectorAll('.quiz-option').forEach(o => o.classList.remove('is-selected'));
    btn.classList.add('is-selected');
    setTimeout(() => { current < TOTAL - 1 ? show(current + 1) : showResults(); }, 300);
  }

  function calc() {
    const scores = { backpaddler: 0, tarpon: 0, fish: 0, custom: 0 };
    for (const qk of Object.keys(S)) { const a = answers[qk]; if (a && S[qk][a]) for (const [b, p] of Object.entries(S[qk][a])) scores[b] += p; }
    let top = 'tarpon', best = 0;
    for (const [b, s] of Object.entries(scores)) if (s > best) { best = s; top = b; }
    return BOARDS[top];
  }

  function showResults() {
    const board = calc();
    const wave = { mushy: 'mushy, waist-to-chest-high surf', average: 'average beachbreak with push', punchy: 'punchy, hollow conditions', varies: 'conditions that change every session' };
    const frust = { missing: "you're tired of watching waves go by", perfect: "your current board only works when everything lines up", twitchy: "you want something planted instead of twitchy", different: "you're ready for a fresh start" };
    const copy = `You're surfing ${wave[answers.q3] || 'real waves'} most sessions, and ${frust[answers.q4] || "you want more from your equipment"}. ${board.description}`;

    document.getElementById('result-model').textContent = board.name;
    document.getElementById('result-type').textContent = board.type;
    document.getElementById('result-tagline').textContent = board.tagline;
    document.getElementById('result-copy').textContent = copy;
    document.getElementById('result-dims').textContent = board.dims;
    document.getElementById('result-price').textContent = board.price;
    const resultImage = document.getElementById('result-image');
    if (resultImage && board.image) resultImage.src = board.image;

    const sBtn = document.getElementById('result-stock-btn');
    const cBtn = document.getElementById('result-custom-btn');
    if (board.stock) { sBtn.textContent = 'See It in Stock'; sBtn.href = './stock.html'; cBtn.textContent = 'Or Get One Custom'; cBtn.href = './custom.html'; }
    else { sBtn.textContent = 'Start Your Custom Order'; sBtn.href = './custom.html'; cBtn.textContent = 'Browse Stock Boards'; cBtn.href = './stock.html'; }

    quiz.querySelectorAll('.quiz-question,.quiz-intraquiz').forEach(el => el.classList.remove('is-active'));
    document.getElementById('quiz-result').classList.add('is-active');
    document.querySelectorAll('.quiz-progress__bar').forEach(b => b.classList.add('is-complete'));
  }

  const hSel = document.getElementById('quiz-height'), wSel = document.getElementById('quiz-weight'), nBtn = document.getElementById('q6-next');
  if (hSel && wSel && nBtn) {
    const chk = () => { nBtn.style.display = (hSel.value && wSel.value) ? 'inline-flex' : 'none'; };
    hSel.addEventListener('change', chk); wSel.addEventListener('change', chk);
    nBtn.addEventListener('click', () => { answers.height = hSel.value; answers.weight = wSel.value; show(current + 1); });
  }

  quiz.addEventListener('click', e => {
    const opt = e.target.closest('.quiz-option');
    if (opt && opt.dataset.question && opt.dataset.value) pick(opt.dataset.question, opt.dataset.value, opt);
  });

  show(0);
});
