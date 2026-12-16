(function () {
  const input = document.getElementById('urlInput');
  const btn = document.getElementById('checkBtn');
  const result = document.getElementById('result');
  if (!input || !btn || !result) return;
  const data = window.CYBERIMMUNE_DATA || {};
  const brands = data.brands || [
    'google',
    'instagram',
    'facebook',
    'apple',
    'amazon',
    'paypal',
    'netflix',
    'steam',
    'telegram',
    'whatsapp',
    'tiktok',
    'microsoft',
    'binance',
  ];
  const suspiciousTlds = data.suspiciousTlds || [
    'xyz',
    'top',
    'club',
    'online',
    'site',
    'fun',
    'buzz',
    'live',
    'tk',
  ];
  const trapWords = data.trapWords || [
    'verify',
    'secure',
    'login',
    'confirm',
    'unlock',
    'free',
    'gift',
    'win',
    'winner',
    'urgent',
    'suspended',
    'blocked',
  ];
  const shorteners = data.shorteners || [
    'bit.ly',
    'tinyurl.com',
    't.co',
    'goo.gl',
    'cutt.ly',
    'is.gd',
  ];

  function cleanUrl(raw) {
    let v = (raw || '').trim();
    if (!v) return '';
    if (!/^https?:\/\//i.test(v)) v = 'https://' + v;
    return v;
  }
  function getDomain(url) {
    try {
      return new URL(url).hostname.toLowerCase();
    } catch (e) {
      return '';
    }
  }
  function levenshtein(a, b) {
    const m = Array.from({ length: b.length + 1 }, (_, i) => [i]);
    for (let j = 0; j <= a.length; j++) m[0][j] = j;
    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        m[i][j] = Math.min(
          m[i - 1][j] + 1,
          m[i][j - 1] + 1,
          m[i - 1][j - 1] + (b[i - 1] === a[j - 1] ? 0 : 1)
        );
      }
    }
    return m[b.length][a.length];
  }
  function brandCheck(domain) {
    const base = domain.replace(/^www\./, '').split('.')[0];
    for (const brand of brands) {
      const b = brand.trim();
      if (!b) continue;
      if (base === b) return null;
      if (base.includes(b) && base !== b) return { brand: b, type: 'include' };
      if (levenshtein(base, b) === 1 && base.length >= 4) return { brand: b, type: 'typo' };
      if (
        base.includes(b.replace('o', '0')) ||
        base.includes(b.replace('l', '1')) ||
        base.includes(b.replace('a', '4'))
      )
        return { brand: b, type: 'typo' };
    }
    return null;
  }
  function scoreUrl(raw) {
    const url = cleanUrl(raw);
    const domain = getDomain(url);
    let score = 0;
    const flags = [];
    let parsed = null;
    try {
      parsed = new URL(url);
    } catch (e) {}
    const tld = domain.split('.').pop();
    if (/^\d+\.\d+\.\d+\.\d+$/.test(domain)) {
      score += 35;
      flags.push({
        t: 'IP вместо домена',
        d: 'Настоящие сайты используют имя, а не голый IP-адрес. Это способ спрятать настоящий адрес.',
        bad: true,
      });
    }
    if (url.includes('@')) {
      score += 25;
      flags.push({
        t: 'Символ @ в ссылке',
        d: 'Всё до @ игнорируется браузером. Так прячут настоящий домен.',
        bad: true,
      });
    }
    if (domain.includes('xn--')) {
      score += 25;
      flags.push({
        t: 'Punycode: xn--',
        d: 'Буквы заменены на похожие из другого алфавита. Визуально — как оригинал, технически — подделка.',
        bad: true,
      });
    }
    const brandHit = brandCheck(domain);
    if (brandHit) {
      score += 40;
      flags.push({
        t: 'Подмена бренда: ' + brandHit.brand,
        d:
          'Домен похож на ' +
          brandHit.brand +
          ', но это не официальный домен. Проверяй написание по буквам.',
        bad: true,
      });
    }
    if (suspiciousTlds.includes(tld)) {
      score += 15;
      flags.push({
        t: 'Подозрительный домен .' + tld,
        d: 'Такие зоны часто используют для одноразовых фишинговых сайтов.',
        bad: true,
      });
    }
    const foundTraps = trapWords.filter((w) => url.toLowerCase().includes(w));
    if (foundTraps.length) {
      score += Math.min(20, foundTraps.length * 10);
      flags.push({
        t: 'Слова-ловушки: ' + foundTraps.join(', '),
        d: 'verify, secure, free, win — слова, которые давят на эмоции и торопят.',
        bad: true,
      });
    }
    if (shorteners.some((s) => domain === s || domain.endsWith('.' + s))) {
      score += 20;
      flags.push({
        t: 'Сокращатель ссылок',
        d: 'Настоящий адрес скрыт. Нельзя понять, куда ведёт ссылка, пока не откроешь её.',
        bad: true,
      });
    }
    const parts = domain.split('.');
    if (parts.length > 3) {
      score += 15;
      flags.push({
        t: 'Слишком много поддоменов',
        d: 'login.secure.bank.com.evil.ru — настоящий домен всегда самый правый. Всё слева — обман.',
        bad: true,
      });
    }
    if (url.length > 75) {
      score += 10;
      flags.push({
        t: 'Очень длинная ссылка',
        d: 'Длинный адрес прячет настоящий домен в середине строки.',
        bad: true,
      });
    }
    if (domain.includes('-') && brandHit) {
      score += 8;
      flags.push({
        t: 'Тире в имени бренда',
        d: 'instagram-secure-login — не Instagram. Официальные домены не добавляют такие слова через тире.',
        bad: true,
      });
    }
    if (parsed && parsed.protocol !== 'https:') {
      score += 12;
      flags.push({
        t: 'Нет HTTPS',
        d: 'Данные по такой ссылке передаются без шифрования. Для входа и оплаты это недопустимо.',
        bad: true,
      });
    }
    if (/login|verify|confirm|restore|billing/.test(url.toLowerCase())) {
      score += 8;
      flags.push({
        t: 'Путь login / verify',
        d: 'Фишинговые страницы имитируют вход и восстановление доступа.',
        bad: true,
      });
    }
    if (score === 0) {
      flags.push({
        t: 'Явных признаков подделки не найдено',
        d: 'Это не гарантия безопасности. Всегда проверяй отправителя и не вводи пароль по ссылке из письма.',
        bad: false,
      });
    }
    if (
      domain &&
      !brandHit &&
      !suspiciousTlds.includes(tld) &&
      parsed &&
      parsed.protocol === 'https:'
    ) {
      flags.push({
        t: 'Домен выглядит обычным',
        d: 'HTTPS есть, опечаток бренда нет, TLD обычный.',
        bad: false,
      });
    }
    return { score: Math.min(100, score), domain: domain || '—', flags, url };
  }
  function render(raw) {
    const r = scoreUrl(raw);
    result.style.display = 'block';
    document.getElementById('resultDomain').textContent = 'ДОМЕН: ' + r.domain.toUpperCase();
    const verdictEl = document.getElementById('verdict');
    const verdictText = document.getElementById('verdictText');
    const scoreValue = document.getElementById('scoreValue');
    const scoreBar = document.getElementById('scoreBar');
    const flagsList = document.getElementById('flagsList');
    const advice = document.getElementById('resultAdvice');
    scoreValue.textContent = r.score;
    scoreBar.style.width = r.score + '%';
    flagsList.innerHTML = '';
    r.flags.forEach((f) => {
      const div = document.createElement('div');
      div.className = 'flag';
      div.innerHTML = '<b>' + f.t + '</b><span>' + f.d + '</span>';
      if (f.bad) div.style.borderLeft = '3px solid #FF4D5E';
      else div.style.borderLeft = '3px solid #00E5A0';
      flagsList.appendChild(div);
    });
    if (r.score >= 70) {
      verdictEl.textContent = 'ОПАСНО';
      verdictEl.style.color = '#DC2626';
      scoreBar.style.background = '#FF4D5E';
      verdictText.textContent =
        'Не открывай эту ссылку и не вводи данные. Если она пришла в письме — удали письмо и проверь аккаунт через официальное приложение.';
      advice.textContent =
        'Что делать: не переходить, не вводить пароль и карту, проверить отправителя вручную через официальный сайт или приложение.';
    } else if (r.score >= 30) {
      verdictEl.textContent = 'ПОДОЗРИТЕЛЬНО';
      verdictEl.style.color = '#B45309';
      scoreBar.style.background = '#FFB020';
      verdictText.textContent =
        'Есть признаки подделки. Не вводи данные, пока не проверишь отправителя вручную.';
      advice.textContent =
        'Что делать: открой официальный сайт вручную из закладок, а не по этой ссылке. Сравни домен по буквам.';
    } else {
      verdictEl.textContent = 'БЕЗОПАСНО';
      verdictEl.style.color = '#047857';
      scoreBar.style.background = '#00E5A0';
      verdictText.textContent =
        'Явных признаков подделки не найдено. Это не гарантия, но риск низкий.';
      advice.textContent =
        'Что делать: всё равно не вводи пароль по ссылке из письма. Заходи через закладки или официальное приложение.';
    }
    result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  btn.addEventListener('click', () => {
    if (!input.value.trim()) {
      input.focus();
      return;
    }
    render(input.value);
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') render(input.value);
  });
  document.querySelectorAll('.chip[data-url]').forEach((chip) => {
    chip.addEventListener('click', () => {
      input.value = chip.getAttribute('data-url');
      render(input.value);
    });
  });
  window.CYBERIMMUNE_SCORE = scoreUrl;
})();
