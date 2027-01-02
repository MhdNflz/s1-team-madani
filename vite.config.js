import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Group project v1.1 · Setup lead <2415143>
// TODO 1: put your matric in the line above

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      // Used Lab 10's ReloadPrompt? Use 'prompt' and keep <ReloadPrompt /> in Layout.
      registerType: 'autoUpdate',
      includeAssets: ['icons/apple-touch-icon.png'],
      manifest: {
        // TODO 2: your group name, e.g. 'CampusEats · s1-team-rahmah'
        name: 'CampusEats · <s1-team-madani>',
        short_name: 'CampusEats',
        description: 'Pre-order food from IIUM mahallah shops.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: '#00685e',
        background_color: '#f7f8fa',
        icons: [
          { src: '/icons/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable-512x512.png', sizes: '512x512',
            type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Precache: every built file, so the app shell opens offline
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
        // Any page URL (/shop/abc, /orders) opens offline from index.html...
        navigateFallback: '/index.html',
        // ...except /__/auth/ (Firebase Hosting): Google sign-in needs the network
        navigateFallbackDenylist: [/^\/__\//],
        // Each urlPattern is copied into sw.js as text: write it in full.
        // The FIRST route that matches wins, so member routes come first.
        runtimeCaching: [
          // TODO 3: one slot per member (you too). Write each member's feature
          //         and matric now; each member pastes their route under their line.
          // ── Feature: <category-filter> · owner <2415493> ──

          // ── Feature: <favourites> · owner <2415143> ──

          // ── Feature: <group-orders> · owner <2413257> ──

          // ── Feature: order-notes · owner 2411467 ──
          {
            urlPattern: ({ url }) => url.pathname === '/data/order-notes.json',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'order-notes-data' },
          },

          // ── Feature: <ratings> · owner <2412093> ──

          // ── App: menu photos (links to other sites) · Setup lead ──
          {
            urlPattern: ({ request }) => request.destination === 'image',
            handler: 'CacheFirst',
            options: {
              cacheName: 'menu-images',
              expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  // TODO 4: if the old vite.config.js had a test: { ... } block, paste it here
})
