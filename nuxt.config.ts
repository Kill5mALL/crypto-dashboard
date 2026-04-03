// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: { enabled: false },
  modules: [],
  runtimeConfig: {
    coingeckoApiKey: process.env.COINGECKO_API_KEY,
  },
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      title: 'Secure Crypto/Finance Dashboard',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Personal Secure Crypto & Finance Dashboard' }
      ],
      link: [
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap'
        }
      ]
    }
  },
  experimental: {
    appManifest: false
  },
  vite: {
    server: {
      allowedHosts: ['.trycloudflare.com']
    }
  }
})
