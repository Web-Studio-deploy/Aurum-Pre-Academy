/* Aurum Pre-Academy: registro de la app instalable y botón "Instalar app" */
(function () {
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
  var aviso = null;
  window.addEventListener('beforeinstallprompt', function (ev) {
    ev.preventDefault();
    if (matchMedia('(display-mode: standalone)').matches) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = 'Instalar app';
    b.setAttribute('aria-label', 'Instalar la app de Aurum Pre-Academy');
    b.style.cssText = 'position:fixed;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));z-index:50;' +
      'display:flex;align-items:center;gap:.5rem;padding:.35rem .95rem .35rem .35rem;background:#000;color:#fff;border:2px solid #ffd60a;' +
      'border-radius:999px;font:600 .9rem/1 "Open Sans",system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.35)';
    var i = new Image(); i.src = 'icon-192.png'; i.alt = ''; i.width = i.height = 30;
    b.insertBefore(i, b.firstChild);
    b.addEventListener('click', function () {
      b.remove(); ev.prompt();
    });
    document.body.appendChild(b); aviso = b;
  });
  window.addEventListener('appinstalled', function () { if (aviso) aviso.remove(); });
})();
