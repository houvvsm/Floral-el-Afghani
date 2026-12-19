/* ==========================================================================
   Floral El Afghani — Hydration Readiness Queue (Classic Script)
   Loaded FIRST before data.js and shared.js.
   ========================================================================== */

(function () {
  var isReady = false;
  var queue = [];
  var fallbackTimer = null;

  function flush() {
    if (isReady) return;
    isReady = true;
    if (fallbackTimer) {
      clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }
    while (queue.length) {
      var fn = queue.shift();
      try {
        fn();
      } catch (err) {
        console.error("[FEA_WHEN_READY] callback error:", err);
      }
    }
  }

  window.FEA_WHEN_READY = function (cb) {
    if (typeof cb !== "function") return;
    if (isReady) {
      cb();
    } else {
      queue.push(cb);
    }
  };

  window.addEventListener("fea:ready", flush);

  if (window.location.protocol === "file:") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", flush);
    } else {
      flush();
    }
  } else {
    fallbackTimer = setTimeout(function () {
      if (!isReady) {
        console.warn("[Floral El Afghani] API module did not respond within 1500ms; using legacy data.js fallback.");
        flush();
      }
    }, 1500);
  }
})();
