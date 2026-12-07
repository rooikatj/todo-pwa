import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/todo-pwa/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      strategies: 'generateSW',
      includeAssets: ['favicon.ico', 'apple-touch-icon-180x180.png', 'icon.svg'],
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        runtimeCaching: [
          {
            // Daily digest JSON from the digest-data branch: always try the
            // network first, fall back to the last copy when offline.
            urlPattern: /^https:\/\/raw\.githubusercontent\.com\/rooikatj\/todo-pwa\/digest-data\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'digest-cache',
              networkTimeoutSeconds: 5,
              expiration: {
                maxEntries: 5,
                maxAgeSeconds: 60 * 60 * 24 * 14,
              },
            },
          },
        ],
      },
      manifest: {
        // Display name only. start_url and scope must stay /todo-pwa/: with no
        // manifest id, Chrome identifies the installed app by start_url, so
        // changing it would orphan the pinned home-screen shortcut.
        name: 'Pocket',
        short_name: 'Pocket',
        start_url: '/todo-pwa/',
        scope: '/todo-pwa/',
        display: 'standalone',
        background_color: '#F0EEF7',
        theme_color: '#2E3A4E',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
})
