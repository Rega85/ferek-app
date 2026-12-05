import type { MetadataRoute } from 'next'

/**
 * Web App Manifest: Férek jde „nainstalovat“ na plochu telefonu (PWA)
 * a stejný základ použije obal pro Google Play a App Store (viz docs/APLIKACE.md).
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Férek – bazar bez podvodníků',
    short_name: 'Férek',
    description: 'Prodávejte a nakupujte z druhé ruky. Chat hlídá podvodné odkazy přes Neklikni.cz.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#ffffff',
    theme_color: '#00BFA6',
    lang: 'cs',
    categories: ['shopping', 'lifestyle'],
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Prodat věc', url: '/listing/new' },
      { name: 'Zprávy', url: '/chat' },
      { name: 'Mapa', url: '/mapa' },
    ],
  }
}
