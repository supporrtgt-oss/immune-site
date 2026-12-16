const BRANDS = ['AGSSV Bank', 'AzCell', 'PhotoApp', 'Delivery24', 'CryptoGift', 'WorkOffer'];
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
function makeScenario(i) {
  const templates = [
    {
      from: 'AGSSV Bank <support@agssv-bank-secure.com>',
      subject: 'Ваша карта заблокирована',
      body:
        'Ваша карта временно заблокирована. Для разблокировки перейдите по ссылке и введите все данные карты. Код дела: ' +
        (1000 + i),
      link: 'https://agssv-bank-secure.com/login?id=' + i,
      phishing: true,
      flags: [
        {
          title: 'Домен — подмена',
          text: 'Настоящий домен банка — agssv.bank. Здесь agssv-bank-secure.com — чужой домен.',
        },
        { title: 'Тон — паника', text: '«Временно заблокирована» — давление, чтобы ты не думал.' },
        {
          title: 'Действие — просят данные',
          text: 'Банк никогда не просит все данные карты по ссылке из SMS.',
        },
      ],
    },
    {
      from: 'AzCell <info@azcell-verify.com>',
      subject: 'Подтвердите номер',
      body: 'Подтвердите, что номер ваш. Введите номер карты и три цифры сзади. Заявка №' + i,
      link: 'https://azcell-verify.com/check?id=' + i,
      phishing: true,
      flags: [
        { title: 'Домен — подмена', text: 'Настоящий — azcell.az. Здесь azcell-verify.com.' },
        {
          title: 'Действие — просят карту',
          text: 'Оператор никогда не просит карту, CVV, логин или пароль.',
        },
      ],
    },
    {
      from: 'Google <noreply@google-secure-login.com>',
      subject: 'Подозрительный вход',
      body:
        'Кто-то пытался войти в ваш Google аккаунт. Срочно подтвердите вход по ссылке. Случай №' +
        i,
      link: 'https://google-secure-login.com/verify?id=' + i,
      phishing: true,
      flags: [
        {
          title: 'Домен — подмена',
          text: 'Настоящий — accounts.google.com. Здесь google-secure-login.com.',
        },
        { title: 'Тон — срочность', text: '«Срочно» — классическое давление.' },
      ],
    },
    {
      from: 'Security <alert@password-check.net>',
      subject: 'Ваш пароль утек',
      body:
        'Ваш пароль найден в утечке. Срочно смените его по ссылке, иначе аккаунт удалят. Проверка №' +
        i,
      link: 'https://password-check.net/change?id=' + i,
      phishing: true,
      flags: [
        {
          title: 'Пароль — поучительный момент',
          text: 'Настоящая проверка утечки никогда не просит ввести старый пароль по ссылке из письма. Проверяй пароль только в самом сервисе.',
        },
        { title: 'Тон — угроза', text: '«Иначе удалят» — давление, а не информация.' },
      ],
    },
    {
      from: 'Delivery24 <track@delivery-fast24.com>',
      subject: 'Посылка задерживается',
      body: 'Ваша посылка задерживается. Оплатите 1 ₼ для доставки по ссылке. Трек №' + i,
      link: 'https://delivery-fast24.com/pay?id=' + i,
      phishing: true,
      flags: [
        { title: 'Домен — подмена', text: 'Проверяй трек только на официальном сайте доставки.' },
        {
          title: 'Действие — просят оплату',
          text: 'Доставка не просит доплату 1 ₼ по ссылке из письма.',
        },
      ],
    },
    {
      from: 'PhotoApp <team@photo-secure-login.ru>',
      subject: 'Ваше фото набрало 1000 лайков',
      body: 'Посмотрите, кто оценил ваше фото. Войдите по ссылке. Пост №' + i,
      link: 'https://photo-secure-login.ru/verify?id=' + i,
      phishing: true,
      flags: [
        {
          title: 'Домен — подмена',
          text: 'Настоящий домен PhotoApp — другой. Здесь photo-secure-login.ru с тире.',
        },
        { title: 'Тон — подарок', text: '«1000 лайков» — любопытство, чтобы ты кликнул.' },
      ],
    },
    {
      from: 'CryptoGift <support@crypto-gift.io>',
      subject: 'Вы выиграли 0.5 BTC',
      body:
        'Вы выиграли 0.5 BTC. Заберите подарок по ссылке, введите кошелёк и пароль. Розыгрыш №' + i,
      link: 'https://crypto-gift.io/claim?id=' + i,
      phishing: true,
      flags: [
        {
          title: 'Пароль — поучительный момент',
          text: 'Никто не дарит крипту за ввод пароля. Это кража кошелька.',
        },
      ],
    },
    {
      from: 'teacher.aylin@school.edu.az',
      subject: 'Домашнее задание на пятницу',
      body: 'Добрый вечер! Домашнее задание на пятницу — параграф 12, упражнения 4 и 5. Вопросы можно задать завтра на уроке.',
      link: 'https://school.edu.az/homework',
      phishing: false,
      flags: [
        {
          title: 'Домен — настоящий',
          text: 'school.edu.az — школьный домен, самый правый — edu.az.',
        },
        {
          title: 'Действие — ничего не просят',
          text: 'Ни пароля, ни карты, ни кода. Просто информация.',
        },
      ],
    },
    {
      from: 'AGSSV Bank <info@agssv.bank>',
      subject: 'Выписка готова',
      body: 'Выписка за месяц готова в приложении. Ничего вводить не нужно. Просто откройте приложение AGSSV Bank.',
      link: 'https://agssv.bank/app',
      phishing: false,
      flags: [
        { title: 'Домен — настоящий', text: 'agssv.bank — официальный домен.' },
        {
          title: 'Действие — безопасное',
          text: 'Просят открыть приложение, а не ввести данные по ссылке.',
        },
      ],
    },
    {
      from: 'Google <no-reply@accounts.google.com>',
      subject: 'Вход с нового устройства',
      body: 'Вы вошли в аккаунт с нового устройства. Если это были не вы, смените пароль в настройках аккаунта.',
      link: 'https://myaccount.google.com/security',
      phishing: false,
      flags: [
        {
          title: 'Домен — настоящий',
          text: 'accounts.google.com и myaccount.google.com — настоящие домены Google.',
        },
        { title: 'Тон — спокойный', text: 'Нет паники, нет «срочно». Просто информация.' },
      ],
    },
    {
      from: 'AzCell <info@azcell.az>',
      subject: 'Ваш тариф обновлён',
      body: 'Ваш тариф обновлён. Ничего вводить не нужно. Детали — в приложении AzCell.',
      link: 'https://azcell.az/tariff',
      phishing: false,
      flags: [
        { title: 'Домен — настоящий', text: 'azcell.az — официальный домен оператора.' },
        { title: 'Действие — безопасное', text: 'Ни карты, ни кода не просят.' },
      ],
    },
    {
      from: 'Пароли <security@immune.local>',
      subject: 'Поучительный момент: пароль',
      body:
        'Пароль «qwerty123» взламывается за секунды. Хороший пароль — длинный, уникальный, с менеджером паролей. Не используй один пароль везде. Урок №' +
        i,
      link: 'https://immune.local/password',
      phishing: false,
      flags: [
        {
          title: 'Пароль — поучительный момент',
          text: 'Длинный уникальный пароль + двухфакторка. Один пароль везде — одна утечка = все аккаунты.',
        },
      ],
    },
  ];
  const t = templates[i % templates.length];
  return {
    id: i,
    from: t.from,
    subject: t.subject,
    body: t.body,
    link: t.link,
    isPhishing: t.phishing,
    flags: t.flags,
    fakeTitle: t.phishing ? 'Вход в AGSSV Bank' : 'Вход',
    fakeDesc: 'Учебная страница. В реальной жизни именно здесь крадут данные.',
  };
}
window.SCENARIOS = Array.from({ length: 10000 }, (_, i) => makeScenario(i));
for (let i = window.SCENARIOS.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  const tmp = window.SCENARIOS[i];
  window.SCENARIOS[i] = window.SCENARIOS[j];
  window.SCENARIOS[j] = tmp;
}
window.TOTAL_SCENARIOS = 10000;
