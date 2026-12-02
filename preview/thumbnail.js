/* Optional mode parameter for the thumbnail artboard; never persists a preference. */
(() => {
  const mode = new URLSearchParams(location.search).get('mode');
  if (mode === 'light' || mode === 'dark') {
    document.documentElement.dataset.theme = mode;
  }
})();
