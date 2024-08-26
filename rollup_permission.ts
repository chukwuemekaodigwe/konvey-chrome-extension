import vue from '@vitejs/plugin-vue'
import { ReadStream, createWriteStream, existsSync } from 'fs'
import fetch from 'node-fetch'
import { resolve as resolvePath } from 'path'
import { RollupOptions } from 'rollup' // Import Rollup types
import { pipeline } from 'stream'
import AutoImport from 'unplugin-auto-import/rollup'
import IconsResolver from 'unplugin-icons/resolver'
import Icons from 'unplugin-icons/rollup'
import Components from 'unplugin-vue-components/rollup'
import { VueRouterAutoImports } from 'unplugin-vue-router'
import VueRouter from 'unplugin-vue-router/rollup'
import { promisify } from 'util'

const streamPipeline = promisify(pipeline)

// Define the Rollup configuration using TypeScript types
const config: RollupOptions = {
  input: {
    setup: 'src/setup/index.html',
    dashboard: 'src/dashboard/index.html',
    login: 'src/login/index.html',
    popup: 'src/popup/index.html',
    addon: 'src/addon/index.html',
    upload: 'src/upload/index.html',
    offscreen: 'src/offscreen/index.html',
  },
  plugins: [
    vue(),

    VueRouter({
      root: '.',
      routesFolder: [
        { src: 'src/dashboard/pages', path: 'dashboard/' },
        { src: 'src/addon/pages', path: 'addon/' },
        { src: 'src/popup/pages', path: 'popup/' },
        { src: 'src/setup/pages', path: 'setup/' },
        { src: 'src/login/pages', path: 'login/' },
        { src: 'src/upload/pages', path: 'upload-preview/' },
      ],
      dts: 'src/typed-router.d.ts',
      extensions: ['.vue'],
    }),

    AutoImport({
      imports: ['vue', VueRouterAutoImports, 'vue/macros', '@vueuse/core'],
      dts: 'src/auto-imports.d.ts',
      dirs: ['src/composables/'],
    }),

    Components({
      dirs: ['src/components'],
      dts: 'src/components.d.ts',
      resolvers: [
        IconsResolver({
          prefix: 'i',
          enabledCollections: ['mdi'],
        }),
      ],
    }),

    Icons({
      autoInstall: true,
      compiler: 'vue3',
      scale: 1.5,
    }),

    mergePermissions({
      permissions: [
        'storage',
        'offscreen',
        'tabs',
        'activeTab',
        'https://*.konvey.app/*',
      ],
    }),

    {
      name: 'fetch-remote-files',
      resolveId(source: string) {
        if (/^https?:\/\//.test(source)) {
          return source
        }
        return null
      },
      async load(id: string) {
        if (/^https?:\/\//.test(id)) {
          console.log(`Fetching remote file: ${id}`)
          const response = await fetch(id)
          if (!response.ok) throw new Error(`Failed to fetch ${id}`)
          const code = await response.text()

          // Save fetched file locally for caching or future builds
          const fileName = id.split('/').pop() // Extract file name
          const filePath = resolvePath(__dirname, 'cached', fileName as string) // Define local path

          // Store the file in a local cache folder
          await streamPipeline(response.body as ReadStream, createWriteStream(filePath))

          return code
        }
        return null
      },
    },

    // postcss({
    //   plugins: [cssnano()], // Minify CSS
    //   extract: true,
    // }),

    // htmlMinifier({
    //   collapseWhitespace: true,
    //   minifyCSS: true,
    //   minifyJS: true,
    // }),

    // terser(), // Minify JavaScript

    // {
    //   name: 'assets-rewrite',
    //   apply: 'build',
    //   transformIndexHtml(html: string, { path }: { path: string }) {
    //     return html.replace(
    //       /"\/assets\//g,
    //       `"${relative(dirname(path), '/assets')}/`
    //     );
    //   },
    // },

    // {
    //   name: 'transform-html',
    //   transformIndexHtml: {
    //     order: 'pre',
    //     handler(html: string) {
    //       return html.replace(/<%=\s*(\w+)\s*%>/gi, (match, p1) => data[p1] || '');
    //     },
    //   },
    // },

    {
      name: 'verify-local-files',
      writeBundle: async (options, bundle) => {
        const missingFiles: string[] = []

        // Iterate over all the bundle entries to check for existence
        for (const [fileName, outputFile] of Object.entries(bundle)) {
          const filePath = resolvePath(options.dir, fileName)
          if (!existsSync(filePath)) {
            missingFiles.push(fileName)
          }
        }

        if (missingFiles.length > 0) {
          console.warn(
            'Warning: The following files are missing after the build:'
          )
          missingFiles.forEach((file) => console.warn(` - ${file}`))
        } else {
          console.log('All files are correctly bundled and available locally.')
        }
      },
    },
  ],
  output: {
    dir: 'dist',
    format: 'es',
    entryFileNames: '[name].js',
    chunkFileNames: '[name]-[hash].js',
    assetFileNames: '[name]-[hash][extname]',
    inlineDynamicImports: true,
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '~': fileURLToPath(new URL('./src', import.meta.url)),
      src: fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
}

export default config
