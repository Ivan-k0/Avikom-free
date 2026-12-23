/* Калькулятор на странице аккумуляторов. Цены берёт из прайса на этой же странице. */
document.addEventListener('DOMContentLoaded', function () {
  var box = document.getElementById('akbCalc');
  if (!box) return;
  var $ = function (id) { return document.getElementById(id); };
  var type = $('calc-type'), cap = $('calc-cap'), kg = $('calc-kg'), qty = $('calc-qty');
  var num = function (el) { return Math.max(0, parseFloat(String(el.value).replace(',', '.')) || 0); };

  function total() {
    var el = document.querySelector('.types-box [data-price="' + type.value + '"]');
    var price = el ? parseInt(el.textContent, 10) : 0;
    return Math.round(price * num(kg) * Math.floor(num(qty)));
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
  cap.addEventListener('change', function () { fill(); if (!cap.value) kg.focus(); show(); });
  type.addEventListener('change', function () { fill(); show(); });
  kg.addEventListener('input', function () { cap.value = ''; show(); });
  qty.addEventListener('input', show);
  $('calc-btn').addEventListener('click', function () {
    openModal();
    $('cb-comment').value = box.dataset.title + ': ' + type.options[type.selectedIndex].text + ', ' +
      Math.floor(num(qty)) + ' × ' + num(kg) + ' ' + box.dataset.kg + ', ≈ ' + total() + ' ' + box.dataset.unit;
  });
  show();
});
