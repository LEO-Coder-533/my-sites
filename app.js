(function () {
  'use strict';

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function (error) {
        console.error('service worker registration failed', error);
      });
    });
  }

  var btn = document.getElementById('install');
  var hint = document.getElementById('ioshint');
  var deferredPrompt = null;

  var standalone = window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;
  var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  function hideInstallUI() {
    if (btn) btn.hidden = true;
    if (hint) hint.hidden = true;
  }

  if (standalone) {
    hideInstallUI();
  } else if (isIOS && hint) {
    hint.hidden = false;
  }

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferredPrompt = event;
    if (btn && !standalone) btn.hidden = false;
  });

  if (btn) {
    btn.addEventListener('click', function () {
      if (!deferredPrompt) return;
      var promptEvent = deferredPrompt;
      deferredPrompt = null;
      btn.hidden = true;
      promptEvent.prompt().then(function () {
        return promptEvent.userChoice;
      }).catch(function (error) {
        console.error('install prompt failed', error);
      });
    });
  }

  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    hideInstallUI();
  });

  function handleDisplayMode(event) {
    if (event.matches) hideInstallUI();
  }

  var mq = window.matchMedia('(display-mode: standalone)');
  if (mq.addEventListener) {
    mq.addEventListener('change', handleDisplayMode);
  } else if (mq.addListener) {
    mq.addListener(handleDisplayMode);
  }
})();
