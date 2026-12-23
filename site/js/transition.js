// Page change: a steel panel wipes up over the page, the next page opens under
// it, and that page lifts the panel off (see page.js). Only with motion on;
// otherwise links behave normally.
(() => {
  const root = document.documentElement;
  const wipe = document.getElementById('wipe');
  if (!wipe) return;

  // Coming back with the browser's Back button can restore a page that was
  // mid-wipe; clear it.
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    root.classList.remove('arriving');
    wipe.classList.remove('is-in');
  });

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!root.classList.contains('motion')) return;
    const a = e.target.closest('a[href]');
    if (!a || a.target || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return;
    if (url.pathname === location.pathname) return; // a link within this page
    e.preventDefault();
    try { sessionStorage.setItem('ced-nav', '1'); } catch { /* storage blocked */ }
    wipe.classList.add('is-in');
    setTimeout(() => { location.href = url.href; }, 560);
  });
})();
