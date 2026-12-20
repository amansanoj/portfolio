(() => {
  let preference = 'system';
  try { preference = localStorage.getItem('theme') || 'system'; } catch {}
  if (!['system', 'light', 'dark'].includes(preference)) preference = 'system';
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  const dark = preference === 'dark' || (preference === 'system' && systemDark.matches);
  document.documentElement.dataset.themePreference = preference;
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.classList.toggle('dark', dark);
  // Keep media links for no-JS clients. Explicitly update the active icon in
  // browsers that only evaluate favicon media queries at navigation time.
  const icons = document.querySelectorAll('link[rel="icon"][media]');
  if (icons.length === 2) {
    const [lightIcon, darkIcon] = icons;
    const syncIcon = () => {
      const selected = systemDark.matches ? darkIcon : lightIcon;
      const icon = selected.cloneNode();
      icon.removeAttribute('media');
      document.querySelector('link[rel="icon"]:not([media])')?.remove();
      document.head.append(icon);
    };
    icons.forEach(icon => icon.remove());
    syncIcon();
    systemDark.addEventListener('change', syncIcon);
  }
})();
