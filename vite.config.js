import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import injectHTML from 'vite-plugin-html-inject'
import { resolve } from 'path'
import fontAwesomeSubset from './vite-plugins/fontawesome-subset.js'

export default defineConfig({
  plugins: [
    fontAwesomeSubset(),
    tailwindcss(),
    injectHTML(),
  ],
  build: {
    rollupOptions: {
      input: {
        // Hauptseite
        main: resolve(__dirname, 'index.html'),

        // Hauptkategorien
        hausmeisterservice: resolve(__dirname, 'hausmeisterservice/index.html'),
        kontakt: resolve(__dirname, 'kontakt/index.html'),
        karriere: resolve(__dirname, 'karriere/index.html'),

        // Außenbereich
        gartengrundstueckspflege: resolve(__dirname, 'gartengrundstueckspflege/index.html'),
        heckenschnitt: resolve(__dirname, 'heckenschnitt/index.html'),
        rasenmaehen: resolve(__dirname, 'rasenmaehen/index.html'),
        reinigung: resolve(__dirname, 'reinigung/index.html'),
        winterdienst: resolve(__dirname, 'winterdienst/index.html'),

        // Innenbereich
        gebaeudereinigung: resolve(__dirname, 'gebaeudereinigung/index.html'),
        rauchmelder: resolve(__dirname, 'rauchmelder/index.html'),
        leerstandsbetreuung: resolve(__dirname, 'leerstandsbetreuung/index.html'),
        entruempelung: resolve(__dirname, 'entruempelung/index.html'),

        // Google-Ads-Landingpages Gebäudereinigung (noindex, nicht in Sitemap/Navigation)
        lpGebaeudereinigung: resolve(__dirname, 'lp/gebaeudereinigung/index.html'),
        lpBueroreinigung: resolve(__dirname, 'lp/bueroreinigung/index.html'),
        lpPraxisreinigung: resolve(__dirname, 'lp/praxisreinigung/index.html'),
        lpTreppenhausreinigung: resolve(__dirname, 'lp/treppenhausreinigung/index.html'),
        lpBauendreinigung: resolve(__dirname, 'lp/bauendreinigung/index.html'),
        lpFensterreinigung: resolve(__dirname, 'lp/fensterreinigung/index.html'),
        lpHeckenrueckschnitt: resolve(__dirname, 'lp/heckenrueckschnitt/index.html'),

        // Rechtliches & Sonstiges
        impressum: resolve(__dirname, 'impressum/index.html'),
        datenschutz: resolve(__dirname, 'datenschutz/index.html'),
        danke: resolve(__dirname, 'danke/index.html'),
      },
    },
  },
})