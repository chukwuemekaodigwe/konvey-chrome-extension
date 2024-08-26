import { crx } from '@crxjs/vite-plugin';
import vue from '@vitejs/plugin-vue';
import { defineConfig, type Plugin } from 'vite';
import VerifyLocalBundle from './verify-localized-bundle'
import localizeBundle from './localize-project'
import manifest from './manifest.config';
import { dirname, relative } from 'path'
import AutoImport from 'unplugin-auto-import/vite'
import IconsResolver from 'unplugin-icons/resolver'
import Icons from 'unplugin-icons/vite'
import Components from 'unplugin-vue-components/vite'
import { VueRouterAutoImports } from 'unplugin-vue-router'
import VueRouter from 'unplugin-vue-router/vite'
import { URL, fileURLToPath } from 'url'
import { defineViteConfig as define } from './define.config'
import packageJson from './package.json'
import MergePermission from './rollup-plugin'


const transformHtmlPlugin = (data) =>
  <Plugin>{
    name: 'transform-html',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html.replace(/<%=\s*(\w+)\s*%>/gi, (match, p1) => data[p1] || '')
      },
    },
  }

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '~': fileURLToPath(new URL('./src', import.meta.url)),
      src: fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  plugins: [
    crx({ manifest }),
    MergePermission({
      permissions: ['offscreen'],
    }),
    
    VueRouter({
      root: '.',
      // Add your own custom pages here. Just add it to the array. Example: 'src/welcome/pages'
      routesFolder: [
        { src: 'src/dashboard/pages', path: 'dashboard/' },
        { src: 'src/addon/pages', path: 'addon/' }, // main camera/screen recorder
        { src: 'src/popup/pages', path: 'popup/' },
        { src: 'src/setup/pages', path: 'setup/' },
        { src: 'src/login/pages', path: 'login/' },
        { src: 'src/upload/pages', path: 'upload-preview/' },
      ],
      dts: 'src/typed-router.d.ts',
      extensions: ['.vue'],
    }),

    vue(),

    // VueDevTools(),

    AutoImport({
      imports: ['vue', VueRouterAutoImports, 'vue/macros', '@vueuse/core'],
      dts: 'src/auto-imports.d.ts',
      dirs: ['src/composables/'],
    }),

    // https://github.com/antfu/unplugin-vue-components
    Components({
      dirs: ['src/components'],
      // generate `components.d.ts` for ts support with Volar
      dts: 'src/components.d.ts',
      resolvers: [
        // auto import icons
        IconsResolver({
          prefix: 'i',
          enabledCollections: ['mdi'],
        }),
      ],
    }),

    // https://github.com/antfu/unplugin-icons
    Icons({
      autoInstall: true,
      compiler: 'vue3',
      scale: 1.5,
    }),

    // rewrite assets to use relative path
    {
      name: 'assets-rewrite',
      order: 'post',
      apply: 'build',
      transformIndexHtml(html, { path }) {
        return html.replace(
          /"\/assets\//g,
          `"${relative(dirname(path), '/assets')}/`
        )
      },
    },
    transformHtmlPlugin({
      HTML_TITLE: packageJson.displayName || packageJson.name,
    }),
    localizeBundle,
    VerifyLocalBundle
  ],
  define,
  build: {
    rollupOptions: {
      input: {
        setup: 'src/setup/index.html',
        dashboard: 'src/dashboard/index.html',
        login: 'src/login/index.html',
        popup: 'src/popup/index.html',
        addon: 'src/addon/index.html',
        upload: 'src/upload/index.html',
        offscreen: 'src/offscreen/index.html',
      },
    },
  },

  html: {
    inject: {
      injectTo: 'head',
      // Specify the CSP meta tag
      head: `<meta http-equiv="Content-Security-Policy" content="script-src 'self' 'unsafe-eval' 'wasm-unsafe-eval' 'inline-speculation-rules' http://localhost:* http://127.0.0.1:*">`,
    },
  },

  // Disable fetching of remote resources
  server: {
    port: 8888,
    strictPort: true,
    hmr: {
      port: 8881,
      overlay: true,
    },
   
  },
  optimizeDeps: {
    // Ensure Vite doesn't try to pre-bundle dependencies
    include: ['vue', '@vueuse/core'],
    exclude: ['vue-demi'],
    
  },
});