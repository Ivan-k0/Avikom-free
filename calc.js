/* Калькулятор на страницах металлов. Цены берёт из прайса на этой же странице. */
document.addEventListener('DOMContentLoaded', function () {
  var box = document.querySelector('.calc[data-title]');
  if (!box) return;
  var $ = function (id) { return document.getElementById(id); };
  var type = $('calc-type'), cap = $('calc-cap'), kg = $('calc-kg'), qty = $('calc-qty');
  var num = function (el) { return Math.max(0, parseFloat(String(el.value).replace(',', '.')) || 0); };

  // На странице меди нет ёмкости и количества, только вес
  var count = function () { return qty ? Math.floor(num(qty)) : 1; };

  function total() {
    var el = document.querySelector('.types-box [data-price="' + type.value + '"]');
    var price = el ? parseInt(el.textContent, 10) : 0;
    return Math.round(price * num(kg) * count());
  }
  function show() {
    var sum = total();
    $('calc-sum').textContent = sum > 0 ? '≈ ' + sum + ' ' + box.dataset.unit : '—';
  }
  // Вес в списке ёмкостей указан с электролитом: слитый легче примерно на четверть, у ТНЖ вес вводят вручную
  function fill() {
    if (type.value.indexOf('akb_tnz') === 0) cap.value = '';
    if (cap.value) kg.value = Math.round(cap.value * (type.value === 'akb_w' ? 0.75 : 1) * 2) / 2;
  }
  if (cap) cap.addEventListener('change', function () { fill(); if (!cap.value) kg.focus(); show(); });
  type.addEventListener('change', function () {
    var own = type.options[type.selectedIndex].dataset.kg; // примерный вес предмета на странице чёрного лома
    if (own) kg.value = own;
    if (cap) fill();
    show();
  });
  kg.addEventListener('input', function () { if (cap) cap.value = ''; show(); });
  if (qty) qty.addEventListener('input', show);
  $('calc-btn').addEventListener('click', function () {
    openModal();
    $('cb-comment').value = box.dataset.title + ': ' + type.options[type.selectedIndex].text + ', ' +
      (qty ? count() + ' × ' : '') + num(kg) + ' ' + box.dataset.kg + ', ≈ ' + total() + ' ' + box.dataset.unit;
  });
  show();
});
