// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  vite: {
    plugins: [VitePWA({
      strategies: 'generateSW', outDir: 'dist/client', injectRegister: null,
      registerType: 'autoUpdate', devOptions: { enabled: false },
      manifest: { name: 'SHEild — Your everyday safety', short_name: 'SHEild', start_url: '/', scope: '/', display: 'standalone', theme_color: '#81142c', background_color: '#fffaf2', icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }] },
      workbox: { navigateFallback: null, globPatterns: ['**/*.{js,css,png,jpg,woff2,ico}'], maximumFileSizeToCacheInBytes: 4000000,
        runtimeCaching: [
          { urlPattern: ({ request, url }) => request.mode === 'navigate' && !url.pathname.startsWith('/~oauth'), handler: 'NetworkFirst', options: { networkTimeoutSeconds: 4 } },
          { urlPattern: ({ url }) => url.origin === self.location.origin && /\/assets\/.*[-.][a-zA-Z0-9_-]{8,}\.(js|css)$/.test(url.pathname), handler: 'CacheFirst', options: { cacheName: 'sheild-assets' } },
          { urlPattern: /^https:\/\/tile\.openstreetmap\.org\//, handler: 'CacheFirst', options: { cacheName: 'sheild-visited-tiles', expiration: { maxEntries: 150, maxAgeSeconds: 604800 }, cacheableResponse: { statuses: [0,200] } } },
        ],
      },
    })],
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
