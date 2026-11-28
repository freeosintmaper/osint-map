
    window.addEventListener('error', function(e) {
      var box = document.getElementById('errorBox');
      if (box) { box.style.display = 'block'; box.textContent = 'Ошибка: ' + e.message; }
    });
    function isMobile() { return window.innerWidth <= 768; }

    // Keep the legacy global function names while implementations live in a testable module.
    function escapeHtml(value) { return window.OSINTSafeLinks.escapeHtml(value); }
    function safeHttpUrl(value) { return window.OSINTSafeLinks.safeHttpUrl(value, window.location.href); }
    function isDirectVideoFile(value) { return window.OSINTSafeLinks.isDirectVideoFile(value); }
    function telegramEmbedUrl(value) { return window.OSINTSafeLinks.telegramEmbedUrl(value); }
  