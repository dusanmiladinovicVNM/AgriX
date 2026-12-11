/* Ekran telefona iz snimka aplikacije: vraca skrol na mesto gde je snimljen. */
(function () {
  function apply() {
    [].forEach.call(document.querySelectorAll('.pwa[data-scroll]'), function (el) {
      el.scrollTop = parseFloat(el.getAttribute('data-scroll')) || 0;
    });
    [].forEach.call(document.querySelectorAll('[data-inner-scroll]'), function (el) {
      el.scrollTop = parseFloat(el.getAttribute('data-inner-scroll')) || 0;
    });
  }
  apply();
  window.addEventListener('load', apply);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(apply);
  window.agxPwaScroll = apply;
})();
