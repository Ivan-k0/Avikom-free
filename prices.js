// ═══════════════════════════════════════
// АВТО-ВИКОМ — Файл цен
// Меняйте цифры здесь — обновится на всех языках и всех страницах
// Каждая цена — одно целое число: «titan: 76,». Диапазоны и буквы нельзя.
// После сохранения GitHub проверяет файл и за 1–2 минуты обновляет страницы.
// Если в цене ошибка, на сайте остаются прежние цены, а на почту приходит письмо от GitHub.
// ═══════════════════════════════════════
var PRICES = {
  // АЛЮМИНИЙ
  aly_perv: 118,   // Первичный
  aly_prof: 106,   // Профиль
  aly_mix:  65,    // Микс
  aly_mot:  65,    // Моторный
  aly_rad:  55,    // Радиатор
  aly_bank: 58,    // Банка
  zam:      80,    // ЦАМ
  mag:      40,    // Магний

  // МЕДЬ
  med:       480,  // Медь / медь-микс (готовая цена, без доп. вычетов)
  med_blesk: 500,  // Медь-блеск
  kabel_min: 150,  // Медный кабель в изоляции: цена от
  kabel_max: 250,  // Медный кабель в изоляции: цена до

  // ЛАТУНЬ
  latun: 306,      // Латунь и радиаторы (-2%)

  // НЕРЖАВЕЙКА
  nerj_10: 18,     // Ni 10%
  nerj_8:  13,     // Ni 8%

  // АКБ
  akb_w:    23,    // Белые
  akb_wz:   19,    // Белые залитые
  akb_gel:  10,    // Гелевые
  akb_eb:   14,    // Эбонитовые
  akb_tnz_b: 15,   // ТНЖ большие
  akb_tnz_m: 13,   // ТНЖ малые
  akb_tnz_k:  7,   // ТНЖ 4 клеммы

  // ПРОЧИЕ
  svinec: 67,      // Свинец
  titan:  76,      // Титан
  chern_lom: 2,    // Чёрный лом
};

document.addEventListener('DOMContentLoaded', function() {

  // Обновляем цену в structured data (JSON-LD Service → offers), синхронизировано с price-badge
  var badge = document.querySelector('.price-badge');
  if (badge) {
    // Цены берём из текста страницы: его проверяет и обновляет scripts/sync-static-prices.py
    var nums = (badge.textContent.match(/\d+/g) || []).map(Number);
    var lowVal, highVal;
    if (nums.length) { lowVal = Math.min.apply(null, nums); highVal = Math.max.apply(null, nums); }
    if (lowVal !== undefined) {
      var tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      var validUntil = tomorrow.toISOString().slice(0, 10);

      document.querySelectorAll('script[type="application/ld+json"]').forEach(function(script) {
        try {
          var data = JSON.parse(script.textContent);
          if (data['@type'] === 'Service') {
            data.offers = (lowVal === highVal)
              ? { '@type': 'Offer', price: String(lowVal), priceCurrency: 'UAH', priceValidUntil: validUntil, availability: 'https://schema.org/InStock' }
              : { '@type': 'AggregateOffer', lowPrice: String(lowVal), highPrice: String(highVal), priceCurrency: 'UAH', priceValidUntil: validUntil, offerCount: '1' };
            script.textContent = JSON.stringify(data);
          }
        } catch (e) {}
      });
    }
  }

});
