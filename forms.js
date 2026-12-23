/* Если заявка не отправилась, клиент видит сообщение с телефоном. Работает для всех форм сайта. */
(function () {
  var lang = /^\/(ua|en)\//.test(location.pathname) ? location.pathname.slice(1, 3) : 'ru';
  var TEXT = {
    ru: 'Заявка не отправилась. Позвоните нам: ',
    ua: 'Заявка не надіслалася. Зателефонуйте нам: ',
    en: 'Your request was not sent. Please call us: '
  }[lang];
  var labels = {};
  document.addEventListener('DOMContentLoaded', function () {
    ['cb-submit', 'sf-btn'].forEach(function (id) {
      var b = document.getElementById(id);
      if (b) labels[id] = b.textContent;
    });
  });

  function clear(btn) {
    var old = btn.parentNode.querySelector('.form-error');
    if (old) old.remove();
  }
  function fail(btn) {
    clear(btn);
    btn.disabled = false;
    btn.textContent = labels[btn.id];
    var p = document.createElement('p');
    p.className = 'form-error';
    p.setAttribute('role', 'alert');
    p.textContent = TEXT;
    var a = document.createElement('a');
    a.href = 'tel:+380503179317';
    a.textContent = '050 317 93 17';
    p.appendChild(a);
    btn.insertAdjacentElement('afterend', p);
  }

  var open = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, url) {
    var xhr = this, r = open.apply(this, arguments);
    if (/\/api\/callback$/.test(url)) {
      // Форма к этому моменту уже заблокировала свою кнопку: по ней понятно, откуда заявка
      var btn = ['cb-submit', 'sf-btn'].map(function (id) { return document.getElementById(id); })
        .filter(function (b) { return b && b.disabled; })[0];
      if (btn) {
        clear(btn);
        xhr.timeout = 20000;
        xhr.addEventListener('loadend', function () {
          var ok = false;
          try { ok = JSON.parse(xhr.responseText).ok; } catch (e) { /* не ответ сервера */ }
          if (!ok) fail(btn);
        });
      }
    }
    return r;
  };
})();
