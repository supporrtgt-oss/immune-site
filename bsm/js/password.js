(function () {
  const input = document.getElementById('passwordInput');
  const btn = document.getElementById('checkPasswordBtn');
  const result = document.getElementById('passwordResult');
  if (!input || !btn || !result) return;

  const common = [
    '123',
    '1234',
    '12345',
    'qwerty',
    'password',
    'admin',
    'letmein',
    '111111',
    '000000',
    'baku',
    'azerbaijan',
    'football',
    'dragon',
    'monkey',
    'love',
    'anna',
    'ayla',
    'leyla',
    'murad',
    'tural',
  ];
  const years = [
    '2005',
    '2006',
    '2007',
    '2008',
    '2009',
    '2010',
    '2011',
    '2012',
    '2013',
    '2014',
    '2015',
    '1990',
    '1995',
    '2000',
    '2020',
    '2021',
    '2022',
    '2023',
    '2024',
    '2025',
    '2026',
  ];

  function charsetSize(p) {
    let size = 0;
    if (/[a-z]/.test(p)) size += 26;
    if (/[A-Z]/.test(p)) size += 26;
    if (/[0-9]/.test(p)) size += 10;
    if (/[^a-zA-Z0-9]/.test(p)) size += 32;
    if (/[а-яА-ЯёЁ]/.test(p)) size += 33;
    return size || 1;
  }
  function formatTime(seconds) {
    if (!isFinite(seconds)) return 'больше 1000 лет';
    if (seconds < 1) return 'меньше секунды';
    if (seconds < 60) return Math.max(1, Math.round(seconds)) + ' сек.';
    if (seconds < 3600) return Math.round(seconds / 60) + ' мин.';
    if (seconds < 86400) return Math.round(seconds / 3600) + ' ч.';
    if (seconds < 31536000) return Math.round(seconds / 86400) + ' дн.';
    if (seconds < 3153600000) return Math.round(seconds / 31536000) + ' лет';
    if (seconds < 315360000000) return Math.round(seconds / 3153600000) + ' тыс. лет';
    return 'больше 1000 лет';
  }
  function analyze(p) {
    const len = p.length;
    const pool = charsetSize(p);
    const entropy = Math.round(len * Math.log2(pool));
    const guessesPerSec = 10000000000;
    const total = Math.pow(pool, len);
    const seconds = total / (guessesPerSec * 2);
    const flags = [];
    if (len >= 14)
      flags.push({
        t: 'Длина: ' + len + ' символов',
        d: 'Отличная длина. Каждый символ резко увеличивает время взлома.',
        bad: false,
      });
    else if (len >= 10)
      flags.push({
        t: 'Длина: ' + len + ' символов',
        d: 'Нормально, но добавь ещё 4 символа — время взлома вырастет в тысячи раз.',
        bad: true,
      });
    else
      flags.push({
        t: 'Слишком короткий: ' + len + ' символов',
        d: 'Короткий пароль перебирается за секунды или минуты.',
        bad: true,
      });
    const types = [/[a-zа-я]/, /[A-ZА-Я]/, /[0-9]/, /[^a-zA-Z0-9а-яА-Я]/].filter((re) =>
      re.test(p)
    ).length;
    if (types >= 3)
      flags.push({
        t: 'Разнообразие: ' + types + ' типа символов',
        d: 'Буквы разного регистра, цифры и символы — хорошая комбинация.',
        bad: false,
      });
    else
      flags.push({
        t: 'Мало типов символов: ' + types,
        d: 'Добавь символы и заглавные буквы, чтобы словарь не угадал.',
        bad: true,
      });
    const low = p.toLowerCase();
    const foundCommon = common.filter((w) => low.includes(w));
    if (foundCommon.length)
      flags.push({
        t: 'Словарные слова: ' + foundCommon.join(', '),
        d: 'Это первое, что пробует словарь при взломе.',
        bad: true,
      });
    const foundYear = years.filter((y) => p.includes(y));
    if (foundYear.length)
      flags.push({
        t: 'Год в пароле: ' + foundYear.join(', '),
        d: 'Дата рождения и год — самая предсказуемая часть пароля.',
        bad: true,
      });
    if (/(.)\1\1/.test(p))
      flags.push({ t: 'Повторы: aaa, 111', d: 'Повторы снижают непредсказуемость.', bad: true });
    if (/123|abc|qwe|asd/.test(low))
      flags.push({
        t: 'Последовательность на клавиатуре',
        d: '123 и qwe — первые комбинации в переборе.',
        bad: true,
      });
    if (!foundCommon.length && !foundYear.length && len >= 12)
      flags.push({
        t: 'Нет очевидных шаблонов',
        d: 'Нет словарных слов и дат. Это уже сильный пароль.',
        bad: false,
      });
    return { entropy, seconds, flags, len, types };
  }
  function render() {
    const p = input.value;
    if (!p) {
      input.focus();
      return;
    }
    const r = analyze(p);
    result.style.display = 'block';
    document.getElementById('entropyValue').textContent = r.entropy;
    document.getElementById('crackTime').textContent = formatTime(r.seconds);
    const verdict = document.getElementById('passwordVerdict');
    const verdictText = document.getElementById('passwordVerdictText');
    const bar = document.getElementById('strengthBar');
    const flagsBox = document.getElementById('passwordFlags');
    const advice = document.getElementById('passwordAdvice');
    flagsBox.innerHTML = '';
    r.flags.forEach((f) => {
      const div = document.createElement('div');
      div.className = 'flag';
      div.innerHTML = '<b>' + f.t + '</b><span>' + f.d + '</span>';
      div.style.borderLeft = f.bad ? '3px solid #FF4D5E' : '3px solid #00E5A0';
      flagsBox.appendChild(div);
    });
    let score = 0;
    if (r.len >= 14) score += 40;
    else if (r.len >= 10) score += 25;
    else score += 10;
    if (r.types >= 3) score += 25;
    else if (r.types === 2) score += 12;
    if (r.entropy >= 60) score += 35;
    else if (r.entropy >= 40) score += 20;
    else score += 5;
    if (r.flags.some((f) => f.bad && f.t.includes('Словарные'))) score -= 20;
    if (r.flags.some((f) => f.bad && f.t.includes('Год'))) score -= 10;
    score = Math.max(0, Math.min(100, score));
    bar.style.width = score + '%';
    if (score >= 75) {
      verdict.textContent = 'СИЛЬНАЯ ПРИВЫЧКА';
      verdict.style.color = '#047857';
      bar.style.background = '#00E5A0';
      verdictText.textContent =
        'Такой пароль не угадать словарём. Главное — не использовать его везде и не делиться им.';
      advice.textContent =
        'Совет: даже сильный пароль должен быть уникальным для каждого сервиса. Используй менеджер паролей.';
    } else if (score >= 45) {
      verdict.textContent = 'СРЕДНЯЯ ПРИВЫЧКА';
      verdict.style.color = '#B45309';
      bar.style.background = '#FFB020';
      verdictText.textContent =
        'Пароль лучше, чем у большинства, но его можно усилить за 30 секунд.';
      advice.textContent =
        'Совет: добавь 4 символа, убери имя и год, добавь фразу и символы. Пример: Anna#любит#Kava!09';
    } else {
      verdict.textContent = 'СЛАБАЯ ПРИВЫЧКА';
      verdict.style.color = '#DC2626';
      bar.style.background = '#FF4D5E';
      verdictText.textContent =
        'Такой пароль словарь угадает быстро. Это не твоя вина — так делают почти все. Но это легко исправить.';
      advice.textContent =
        'Совет: возьми фразу, которую знаешь только ты, и добавь символы и цифры. Длина важнее сложности.';
    }
    result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  btn.addEventListener('click', render);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') render();
  });
  document.querySelectorAll('.chip[data-password]').forEach((chip) => {
    chip.addEventListener('click', () => {
      input.value = chip.getAttribute('data-password');
      render();
    });
  });
  const genBtn = document.getElementById('generateBtn');
  const genOut = document.getElementById('generatedPassword');
  if (genBtn && genOut) {
    genBtn.addEventListener('click', () => {
      const words = [
        'Kava',
        'Qora',
        'Dəniz',
        'Ulduz',
        'Kitab',
        'Sahil',
        'Qartal',
        'Yolka',
        'Musiqi',
        'Baku',
        'Alma',
        'Dəmir',
      ];
      const symbols = ['#', '!', '$', '%', '&', '*'];
      const w1 = words[Math.floor(Math.random() * words.length)];
      const w2 = words[Math.floor(Math.random() * words.length)];
      const s1 = symbols[Math.floor(Math.random() * symbols.length)];
      const s2 = symbols[Math.floor(Math.random() * symbols.length)];
      const n1 = Math.floor(10 + Math.random() * 89);
      const n2 = Math.floor(10 + Math.random() * 89);
      genOut.textContent = w1 + s1 + n1 + '!' + w2 + s2 + n2;
      input.value = genOut.textContent;
      render();
    });
  }
})();
