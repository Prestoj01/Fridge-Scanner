import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

/** The Latin font files the first screen always uses. */
const CRITICAL_FONTS =
  /(playfair-display-latin-wght-(normal|italic)|archivo-latin-wdth-normal)-[\w-]+\.woff2$/

/**
 * Preloads the first screen's fonts from index.html, so they download
 * alongside the scripts instead of after the stylesheet is parsed. Headlines
 * then appear in Playfair without a visible swap from the fallback font.
 */
function preloadFonts(): Plugin {
  return {
    name: 'fridge-scanner-preload-fonts',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_, context) {
        const files = Object.keys(context.bundle ?? {}).filter((name) => CRITICAL_FONTS.test(name))
        return files.map((file) => ({
          tag: 'link',
          attrs: {
            rel: 'preload',
            href: `${process.env.VITE_BASE ?? '/fridge-scanner/'}${file}`,
            as: 'font',
            type: 'font/woff2',
            crossorigin: '',
          },
          injectTo: 'head' as const,
        }))
      },
    },
  }
}

/** Files from public/ that the app needs offline. */
const PUBLIC_FILES = ['manifest.webmanifest', 'favicon.svg', 'icons/icon-192.png']

/**
 * Emits sw.js from pwa/service-worker.js with this build's file list, so the
 * service worker can cache the whole app on install. Font subsets for other
 * alphabets are left out; they are cached the first time a page uses them.
 */
function serviceWorker(): Plugin {
  return {
    name: 'fridge-scanner-service-worker',
    apply: 'build',
    generateBundle(_, bundle) {
      const built = Object.keys(bundle).filter(
        (name) =>
          !name.endsWith('.map') &&
          name !== 'index.html' &&
          // The HEIC converter is large and only needed for some photos.
          !name.includes('heic') &&
          !/(cyrillic|greek|vietnamese|latin-ext)/.test(name),
      )
      const files = ['./', ...PUBLIC_FILES, ...built]
      const version = createHash('sha256').update(files.join('\n')).digest('hex').slice(0, 12)
      const source = readFileSync('pwa/service-worker.js', 'utf8')
        .replace("'__VERSION__'", JSON.stringify(version))
        .replace('self.__PRECACHE__', JSON.stringify(files))
      this.emitFile({ type: 'asset', fileName: 'sw.js', source })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages serves the site from /<repo-name>/. The deploy workflow sets
  // VITE_BASE to the exact repository name; the default is used locally.
  base: process.env.VITE_BASE ?? '/fridge-scanner/',
  plugins: [react(), serviceWorker(), preloadFonts()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    // Whole-app tests take about half a second alone, but can run far slower
    // when every file runs in parallel on a busy CI machine.
    testTimeout: 15_000,
    // Playwright runs the end-to-end tests in e2e/.
    exclude: ['e2e/**', 'node_modules/**', 'dist/**'],
  },
})
