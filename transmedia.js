(function () {
  'use strict';

  function videoId(value) {
    try {
      var url = new URL(value);
      if (url.protocol !== 'https:') return null;
      var host = url.hostname.toLowerCase();
      var id = null;
      if (host === 'youtu.be') id = url.pathname.split('/')[1];
      else if (host === 'youtube.com' || host === 'www.youtube.com' || host === 'm.youtube.com') {
        id = url.pathname === '/watch' ? url.searchParams.get('v') : url.pathname.match(/^\/(?:shorts|live|embed)\/([\w-]{11})/)?.[1];
      }
      return /^[\w-]{11}$/.test(id || '') ? id : null;
    } catch (e) { return null; }
  }

  fetch('transmedia-video.json', { cache: 'no-store' })
    .then(function (response) { if (!response.ok) throw new Error('Configuración no disponible'); return response.json(); })
    .then(function (config) {
      var id = videoId(config.youtube_url);
      if (!id) return;
      var watch = 'https://www.youtube.com/watch?v=' + id;
      document.querySelectorAll('[data-video-youtube]').forEach(function (link) { link.href = watch; });
      document.querySelectorAll('[data-video-pending]').forEach(function (item) { item.hidden = true; });
      document.querySelectorAll('[data-video-ready]').forEach(function (item) { item.hidden = false; });
      var frame = document.getElementById('bellavista-video');
      if (frame) frame.src = 'https://www.youtube-nocookie.com/embed/' + id;
    })
    .catch(function () { /* Sin URL publicada, las opciones de video siguen ocultas. */ });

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
