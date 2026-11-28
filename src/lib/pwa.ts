export async function registerOfflineApp() {
  if (!('serviceWorker' in navigator)) return;
  const host = window.location.hostname.toLowerCase();
  const lovable = /\.(lovable\.app|gpt-eng\.com|gptengineer\.run)$/.test(host);
  const preview = lovable && (/^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(host.split('.')[0] ?? '') || /^project--.+-dev\./.test(host));
  const forbidden = !import.meta.env.PROD || window.self !== window.top || preview || /(^|\.)(lovableproject\.com|lovableproject-dev\.com|beta\.lovable\.dev)$/.test(host) || new URLSearchParams(window.location.search).get('sw') === 'off';
  if (forbidden) { const registrations = await navigator.serviceWorker.getRegistrations(); await Promise.all(registrations.filter(r => [r.active, r.waiting, r.installing].some(w => w && new URL(w.scriptURL).pathname === '/sw.js')).map(r => r.unregister())); return; }
  const registration = await navigator.serviceWorker.register('/sw.js');
  await navigator.serviceWorker.ready;
  try { const cache = await caches.open(`workbox-runtime-${registration.scope}`); if (!await cache.match(location.pathname)) await cache.add(location.pathname); } catch { /* First offline load may not be cacheable. */ }
}