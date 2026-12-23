/* События для Google Analytics: звонки, мессенджеры, заявки.
   Имена, телефоны и тексты заявок сюда не попадают. */
(function () {
  function send(name, params) { if (typeof window.gtag === 'function') window.gtag('event', name, params); }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href');
    if (h.indexOf('tel:') === 0) send('phone_click', { page: location.pathname });
    else if (/^https:\/\/t\.me\/avikom1998/.test(h)) send('telegram_channel_click', { page: location.pathname });
    else if (/^https:\/\/t\.me\//.test(h)) send('messenger_click', { messenger: 'telegram', page: location.pathname });
    else if (/^https:\/\/wa\.me\//.test(h)) send('messenger_click', { messenger: 'whatsapp', page: location.pathname });
    else if (h.indexOf('viber:') === 0) send('messenger_click', { messenger: 'viber', page: location.pathname });
    else if (/^https:\/\/maps\./.test(h)) send('route_click', { page: location.pathname });
  }, true);

  // Заявка считается, только когда сервер её принял и показан блок «Заявка принята»
  document.addEventListener('DOMContentLoaded', function () {
    ['modalSuccess', 'sf-ok'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el || !window.MutationObserver) return;
      var shown = false;
      new MutationObserver(function () {
        var now = el.style.display === 'block';
        if (now && !shown) send('generate_lead', { form: id === 'sf-ok' ? 'page_form' : 'callback', page: location.pathname });
        shown = now;
      }).observe(el, { attributes: true, attributeFilter: ['style'] });
    });
  });
})();
