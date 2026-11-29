export function applySignalFavicon(locked: boolean): void {
  if (typeof document === 'undefined') return;
  const dotColor = locked ? '#d9382e' : '#e2a44b';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#0c0d10"/><circle cx="16" cy="16" r="10" fill="none" stroke="#ede6d6" stroke-width="1.8" opacity="0.45"/><circle cx="16" cy="16" r="4.5" fill="${dotColor}"/></svg>`;
  const href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  link.href = href;
}
