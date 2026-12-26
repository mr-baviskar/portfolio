// Runs before first paint to apply the saved theme with no flash.
// Kept as an external file so a strict Content-Security-Policy
// (script-src 'self') can be used in production without 'unsafe-inline'.
(function () {
  try {
    var saved = localStorage.getItem("theme");
    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    var isDark = saved === "dark" || (!saved && prefersDark);
    document.documentElement.classList.toggle("dark", isDark);
    // The admin dashboard keeps a roomier rem base than the public site, so
    // flag it on <html> before first paint (client navigations re-apply this).
    document.documentElement.classList.toggle(
      "admin-route",
      window.location.pathname.indexOf("/admin") === 0,
    );
  } catch (e) {
    /* ignore */
  }
})();
