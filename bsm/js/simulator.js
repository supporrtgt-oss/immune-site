let sessionScenarios = [];
let currentIndex = 0;
let correctCount = 0;
let streak = 0;
let bestStreak = 0;
let xp = 0;

function startSession() {
  const pool = window.SCENARIOS || [];
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  sessionScenarios = shuffled.slice(0, 10);
  currentIndex = 0;
  correctCount = 0;
  streak = 0;
  xp = 0;
  updateStats();
  showScenario();
}
function updateStats() {
  const acc = document.getElementById('accuracyValue');
  const st = document.getElementById('streakValue');
  const bar = document.getElementById('progressBar');
  const count = document.getElementById('questionCount');
  if (acc)
    acc.textContent =
      currentIndex === 0 ? '—' : Math.round((correctCount / currentIndex) * 100) + '%';
  if (st) st.textContent = streak;
  if (bar) bar.style.width = (currentIndex / 10) * 100 + '%';
  if (count) count.textContent = currentIndex + 1 + ' / 10  •  всего в базе 10000';
}
function showScenario() {
  const s = sessionScenarios[currentIndex];
  if (!s) return;
  const avatar = document.getElementById('mailAvatar');
  if (avatar) avatar.textContent = s.from.charAt(0).toUpperCase();
  const from = document.getElementById('mailFrom');
  if (from) from.textContent = s.from;
  const subj = document.getElementById('mailSubject');
  if (subj) subj.textContent = s.subject;
  const body = document.getElementById('mailBody');
  if (body) body.textContent = s.body;
  const link = document.getElementById('mailLink');
  if (link) link.textContent = s.link;
  const fb = document.getElementById('feedback');
  if (fb) fb.style.display = 'none';
  updateStats();
}
function answer(isPhishingChoice) {
  const s = sessionScenarios[currentIndex];
  const ok = isPhishingChoice === s.isPhishing;
  if (ok) {
    correctCount++;
    streak++;
    bestStreak = Math.max(bestStreak, streak);
    xp += 50 + streak * 10;
  } else {
    streak = 0;
  }
  const fb = document.getElementById('feedback');
  const title = document.getElementById('feedbackTitle');
  const text = document.getElementById('feedbackText');
  const flags = document.getElementById('feedbackFlags');
  if (title) title.textContent = ok ? 'Верно!' : 'Неверно — смотри разбор';
  if (text) text.textContent = s.isPhishing ? 'Это был фишинг.' : 'Это было настоящее письмо.';
  if (flags) {
    flags.innerHTML = '';
    s.flags.forEach((f) => {
      const d = document.createElement('div');
      d.className = 'flag';
      d.innerHTML = '<b>' + f.title + '</b><span>' + f.text + '</span>';
      flags.appendChild(d);
    });
  }
  if (fb) fb.style.display = 'block';
  updateStats();
  try {
    localStorage.setItem(
      'immune_xp',
      String(parseInt(localStorage.getItem('immune_xp') || '0') + (ok ? 50 : 0))
    );
  } catch (e) {}
}
document.addEventListener('DOMContentLoaded', () => {
  const startBtn = document.getElementById('startBtn');
  const startScreen = document.getElementById('startScreen');
  const gameScreen = document.getElementById('gameScreen');
  const resultScreen = document.getElementById('resultScreen');
  if (startBtn)
    startBtn.addEventListener('click', () => {
      if (startScreen) startScreen.style.display = 'none';
      if (gameScreen) gameScreen.style.display = 'block';
      if (resultScreen) resultScreen.style.display = 'none';
      startSession();
    });
  const ph = document.getElementById('choicePhishing');
  if (ph) ph.addEventListener('click', () => answer(true));
  const lg = document.getElementById('choiceLegit');
  if (lg) lg.addEventListener('click', () => answer(false));
  const next = document.getElementById('nextBtn');
  if (next)
    next.addEventListener('click', () => {
      currentIndex++;
      if (currentIndex >= 10) {
        if (gameScreen) gameScreen.style.display = 'none';
        if (resultScreen) resultScreen.style.display = 'block';
        const fa = document.getElementById('finalAccuracy');
        if (fa) fa.textContent = Math.round((correctCount / 10) * 100) + '%';
        const fc = document.getElementById('finalCorrect');
        if (fc) fc.textContent = correctCount + ' / 10';
        const fx = document.getElementById('finalXp');
        if (fx) fx.textContent = xp + ' XP';
        const today = new Date().toISOString().slice(0, 10);
        try {
          localStorage.setItem('immune_visit_' + today, '1');
        } catch (e) {}
      } else {
        showScenario();
      }
    });
  const restart = document.getElementById('restartBtn');
  if (restart)
    restart.addEventListener('click', () => {
      if (resultScreen) resultScreen.style.display = 'none';
      if (gameScreen) gameScreen.style.display = 'block';
      startSession();
    });
  const mailLink = document.getElementById('mailLink');
  const fakePage = document.getElementById('fakePage');
  if (mailLink && fakePage)
    mailLink.addEventListener('click', () => {
      fakePage.style.display = 'flex';
      const f = document.getElementById('fakeForm');
      if (f) f.style.display = 'block';
      const c = document.getElementById('fakeCaught');
      if (c) c.style.display = 'none';
    });
  const fakeClose = document.getElementById('fakeClose');
  if (fakeClose && fakePage)
    fakeClose.addEventListener('click', () => {
      fakePage.style.display = 'none';
    });
  const fakeSubmit = document.getElementById('fakeSubmit');
  if (fakeSubmit)
    fakeSubmit.addEventListener('click', () => {
      const f = document.getElementById('fakeForm');
      if (f) f.style.display = 'none';
      const c = document.getElementById('fakeCaught');
      if (c) c.style.display = 'block';
    });
  const fakeBack = document.getElementById('fakeBack');
  if (fakeBack && fakePage)
    fakeBack.addEventListener('click', () => {
      fakePage.style.display = 'none';
    });
});
