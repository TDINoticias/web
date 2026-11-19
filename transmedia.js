(function () {
  'use strict';

  document.querySelectorAll('.tm-page .grafico').forEach(function (figure) {
    var box = figure.querySelector('.grafico-box');
    var open = figure.querySelector('button.grafico-expand');
    var close = figure.querySelector('.grafico-close');
    if (!box || !open || !close) return;
    function setExpanded(on) {
      box.classList.toggle('expanded', on);
      document.body.classList.toggle('lock', on);
      open.setAttribute('aria-expanded', String(on));
      (on ? close : open).focus({ preventScroll: true });
    }
    open.addEventListener('click', function () { setExpanded(true); });
    close.addEventListener('click', function () { setExpanded(false); });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && box.classList.contains('expanded')) setExpanded(false);
    });
  });
})();
