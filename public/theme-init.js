// Runs before first paint to apply the saved theme with no flash.
// Kept as an external file so a strict Content-Security-Policy
// (script-src 'self') can be used in production without 'unsafe-inline'.
(function () {
  try {
    var saved = localStorage.getItem("theme");
    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    var isDark = saved === "dark" || (!saved && prefersDark);
    document.documentElement.classList.toggle("dark", isDark);
  } catch (e) {
    /* ignore */
  }
})();
