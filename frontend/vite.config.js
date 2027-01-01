import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  server: { proxy: { '/api': process.env.API_PROXY || 'http://localhost:3001' } },
  plugins: [
    react(),
    VitePWA({
      // New deploys take over at once; src/lib/update.js registers it and reloads the app
      registerType: 'autoUpdate',
      injectRegister: null,

      // Include static assets in the precache manifest
      includeAssets: ['icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'],

      manifest: {
        name: 'Life OS',
        short_name: 'Life OS',
        description: 'Personal OS: daily check-ins, habits, fitness, diet',
        start_url: '/',
        display: 'standalone',
        background_color: '#E3EAD6',
        theme_color: '#E3EAD6',
        orientation: 'portrait-primary',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          // Full-bleed artwork with the rings inside the safe zone, so Android can crop it to any shape
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icons/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
      },

      workbox: {
        // Push handlers for the morning chapter and evening shutdown
        importScripts: ['push-sw.js'],

        // Precache everything Vite emits (including hashed JS/CSS chunks)
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,woff,woff2}'],

        // Serve index.html for any navigation miss (SPA fallback)
        navigateFallback: '/index.html',

        // Don't apply navigateFallback to API or Supabase calls
        navigateFallbackDenylist: [/^\/api\//, /^https:\/\//],

        runtimeCaching: [
          // Exercise + food databases: fast from cache, refreshed in the background (works offline at the gym)
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/data/'),
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'life-os-data', expiration: { maxEntries: 10 } },
          },
          // Exercise photos (free-exercise-db on GitHub)
          {
            urlPattern: /^https:\/\/raw\.githubusercontent\.com\/yuhonas\/free-exercise-db\/.*/i,
            handler: 'CacheFirst',
            options: { cacheName: 'exercise-images', expiration: { maxEntries: 300, maxAgeSeconds: 60 * 60 * 24 * 180 }, cacheableResponse: { statuses: [0, 200] } },
          },
          // Cache Google Fonts stylesheets for a year
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-css',
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
          // Cache Google Fonts files for a year
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-files',
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
        ],
      },
    }),
  ],
})
