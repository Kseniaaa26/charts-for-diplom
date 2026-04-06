// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@pinia/nuxt'],
  css: ['element-plus/dist/index.css'],
  ssr: false, // Отключаем SSR для избежания проблем с гидратацией
  build: {
    transpile: ["charts-for-diplom"],
  },
})