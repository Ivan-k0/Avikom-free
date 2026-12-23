/* Часы работы. Меняйте здесь: плашка и кнопки на главных страницах (RU/UA/EN) обновятся сами.
   Текст «Пн–Пт 8:30–17:00» под кнопками, в контактах и футере — обычный текст в HTML. */
(function () {
  var OPEN = 8 * 60 + 30, LUNCH_START = 12 * 60, LUNCH_END = 13 * 60, CLOSE = 17 * 60;
  var FOUNDED = 1998;
  // Дополнительные выходные (праздники), формат 'ГГГГ-ММ-ДД': ['2027-01-01']
  var HOLIDAYS = [];

  var TEXT = {
    ru: {
      open: 'Сейчас открыто, до 17:00', lunch: 'Обед, откроемся в 13:00',
      before: 'Сейчас закрыто, откроемся в 8:30',
      after: function (d) { return 'Сейчас закрыто, ждём ' + d + ' с 8:30'; },
      off: function (d) { return 'Сегодня выходной, ждём ' + d + ' с 8:30'; },
      note: function (d) { return 'Перезвоним ' + d + ' с 8:30'; },
      tomorrow: 'завтра', short: ['в вс', 'в пн', 'во вт', 'в ср', 'в чт', 'в пт', 'в сб'],
      full: ['в воскресенье', 'в понедельник', 'во вторник', 'в среду', 'в четверг', 'в пятницу', 'в субботу'],
      years: ['год', 'года', 'лет']
    },
    uk: {
      open: 'Зараз відчинено, до 17:00', lunch: 'Обід, відчинимось о 13:00',
      before: 'Зараз зачинено, відчинимось о 8:30',
      after: function (d) { return 'Зараз зачинено, чекаємо ' + d + ' з 8:30'; },
      off: function (d) { return 'Сьогодні вихідний, чекаємо ' + d + ' з 8:30'; },
      note: function (d) { return 'Передзвонимо ' + d + ' з 8:30'; },
      tomorrow: 'завтра', short: ['у нд', 'у пн', 'у вт', 'у ср', 'у чт', 'у пт', 'у сб'],
      full: ['у неділю', 'у понеділок', 'у вівторок', 'у середу', 'у четвер', 'у п’ятницю', 'у суботу'],
      years: ['рік', 'роки', 'років']
    },
    en: {
      open: 'Open now, until 17:00', lunch: 'Lunch break, back at 13:00',
      before: 'Closed now, opening at 8:30',
      after: function (d) { return 'Closed now, open ' + d + ' from 8:30'; },
      off: function (d) { return 'Closed today, open ' + d + ' from 8:30'; },
      note: function (d) { return 'We will call you back ' + d + ' from 8:30'; },
      tomorrow: 'tomorrow', short: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      full: ['on Sunday', 'on Monday', 'on Tuesday', 'on Wednesday', 'on Thursday', 'on Friday', 'on Saturday'],
      years: ['year', 'years', 'years']
    }
  };

  // Время в Одессе, независимо от часового пояса посетителя
  function odessa(date) {
    var p = {};
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'Europe/Kiev', hourCycle: 'h23', year: 'numeric', month: 'numeric',
      day: 'numeric', hour: 'numeric', minute: 'numeric'
    }).formatToParts(date).forEach(function (x) { p[x.type] = +x.value; });
    return { day: new Date(Date.UTC(p.year, p.month - 1, p.day)), minutes: (p.hour % 24) * 60 + p.minute };
  }
  function isWorkday(day) {
    var w = day.getUTCDay();
    return w !== 0 && w !== 6 && HOLIDAYS.indexOf(day.toISOString().slice(0, 10)) === -1;
  }
  function plural(n, forms) {
    var a = n % 10, b = n % 100;
    if (a === 1 && b !== 11) return forms[0];
    return a >= 2 && a <= 4 && (b < 12 || b > 14) ? forms[1] : forms[2];
  }

  function getStatus(date, lang) {
    var t = TEXT[lang] || TEXT.ru, now = odessa(date), m = now.minutes;
    var next = now.day, days = 0;
    do { next = new Date(next.getTime() + 864e5); days++; } while (!isWorkday(next));
    var w = next.getUTCDay(), short = days === 1 ? t.tomorrow : t.short[w];
    var s = { dayOff: !isWorkday(now.day), note: t.note(days === 1 ? t.tomorrow : t.full[w]) };
    var years = now.day.getUTCFullYear() - FOUNDED;
    s.years = years + ' ' + (lang === 'en' ? 'years' : plural(years, t.years));
    if (s.dayOff) { s.state = 'closed'; s.text = t.off(short); }
    else if (m < OPEN) { s.state = 'closed'; s.text = t.before; }
    else if (m >= CLOSE) { s.state = 'closed'; s.text = t.after(short); }
    else if (m >= LUNCH_START && m < LUNCH_END) { s.state = 'lunch'; s.text = t.lunch; }
    else { s.state = 'open'; s.text = t.open; }
    return s;
  }

  function render(date) {
    var s = getStatus(date || new Date(), document.documentElement.lang);
    var badge = document.getElementById('hours-badge');
    if (!badge) return;
    badge.className = 'hero-badge is-' + s.state;
    badge.querySelector('.hours-text').textContent = s.text;
    document.getElementById('hero-years').textContent = s.years;
    document.querySelector('.hero-inner').classList.toggle('day-off', s.dayOff);
    document.getElementById('hours-note').textContent = s.note + '.';
    var modalText = document.querySelector('#modalForm > p');
    var doneText = document.querySelector('#modalSuccess > p');
    [modalText, doneText].forEach(function (el) {
      if (!el) return;
      if (!el.dataset.workday) el.dataset.workday = el.textContent;
      el.textContent = s.dayOff ? s.note + '.' : el.dataset.workday;
    });
  }

  window.renderHours = render;
  window.getHoursStatus = getStatus;
  function start() { render(); setInterval(function () { render(); }, 60000); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
