import fs from 'node:fs'
import path from 'node:path'
import { actviewPlugin } from '@actview/compiler/vite'
import jsxScopedPlugin from '@10coding/jsx-scoped'
import c from 'picocolors'
import {
  mergeConfig,
  normalizePath,
  searchForWorkspaceRoot,
  type EnvironmentModuleNode,
  type Plugin,
  type ResolvedConfig,
  type Rollup,
  type UserConfig
} from 'vite'
import {
  APP_PATH,
  DEFAULT_THEME_PATH,
  DIST_CLIENT_PATH,
  SITE_DATA_ID,
  SITE_DATA_REQUEST_PATH,
  resolveAliases
} from './alias'
import { isAdditionalConfigFile, resolvePages, type SiteConfig } from './config'
import {
  clearPageCache,
  createMarkdownPageRenderFn,
  type MarkdownPageResult
} from './markdown/page'
import { createMarkdownToActviewPageCompiler } from './markdownToActview'
import type { PageCompiler } from './pageCompiler'
import { dynamicRoutesPlugin } from './plugins/dynamicRoutesPlugin'
import { localSearchPlugin } from './plugins/localSearchPlugin'
import { rewritesPlugin } from './plugins/rewritesPlugin'
import { staticDataPlugin } from './plugins/staticDataPlugin'
import { webFontsPlugin } from './plugins/webFontsPlugin'
import { slash, type PageDataPayload } from './shared'
import { deserializeFunctions, serializeFunctions } from './utils/fnSerialize'
import { cacheAllGitTimestamps } from './utils/getGitTimestamp'

declare module 'vite' {
  interface UserConfig {
    vitepress?: SiteConfig
  }
}

const themeRE = /(?:^|\/)\.vitepress\/theme\/index\.(m|c)?(j|t)sx?$/
const startsWithThemeRE = /^@theme(?:\/|$)/
const docsearchRE = /\/docsearch\.css(?:$|\?)/
const VIRTUAL_PAGE_PREFIX = 'virtual:vitepress-page:'
const VIRTUAL_PAGE_SUFFIX = '.tsx'
const RESOLVED_VIRTUAL_PAGE_PREFIX = '\0' + VIRTUAL_PAGE_PREFIX

function toVirtualPageId(file: string) {
  return `${VIRTUAL_PAGE_PREFIX}${Buffer.from(file).toString('base64url')}${VIRTUAL_PAGE_SUFFIX}`
}

function fromVirtualPageId(id: string) {
  if (!id.startsWith(RESOLVED_VIRTUAL_PAGE_PREFIX)) return undefined
  const encoded = id.slice(
    RESOLVED_VIRTUAL_PAGE_PREFIX.length,
    -VIRTUAL_PAGE_SUFFIX.length
  )
  return Buffer.from(encoded, 'base64url').toString('utf8')
}

const hashRE = /\.([-\w]+)\.js$/
// matches client-side js blocks in MPA mode.
// in the future we may add different execution strategies like visible or
// media queries.
const scriptClientRE = /<script\b[^>]*client\b[^>]*>([^]*?)<\/script>/

const isPageChunk = (
  chunk: Rollup.OutputAsset | Rollup.OutputChunk
): chunk is Rollup.OutputChunk & { facadeModuleId: string } =>
  !!(
    chunk.type === 'chunk' &&
    chunk.isEntry &&
    chunk.facadeModuleId &&
    chunk.facadeModuleId.endsWith('.md')
  )

const cleanUrl = (url: string): string => url.replace(/[?#].*$/s, '')

export async function createVitePressPlugin(
  siteConfig: SiteConfig,
  ssr = false,
  pageToHashMap?: Record<string, string>,
  clientJSMap?: Record<string, string>,
  restartServer?: () => Promise<void>,
  pageCompiler?: PageCompiler
) {
  const {
    srcDir,
    configPath,
    configDeps,
    markdown,
    site,
    actview: userActViewPluginOptions,
    vite: userViteConfig,
    lastUpdated,
    cleanUrls
  } = siteConfig

  let markdownToPage: Awaited<
    ReturnType<typeof createMarkdownPageRenderFn>
  >
  const compilePage = pageCompiler ?? createMarkdownToActviewPageCompiler()
  const pageModuleSources = new Map<string, string>()
  // Vite 的依赖预构建缓存（<cacheDir>/deps）不在 node_modules 下，会被
  // actview-transform 当作项目源码。缓存里是 esbuild 预构建后的普通 JS
  // （例如 d3-hierarchy 的 `function Node(data)`），不能应用 ActView 的
  // 组件函数校验。把实际 cacheDir 自动加入 Babel 排除规则，同时保留用户
  // 通过 `actview.babel.exclude` 声明的规则。
  const cacheDir = normalizePath(siteConfig.cacheDir).replace(/\/+$/, '')
  const actview = actviewPlugin({
    ...userActViewPluginOptions,
    babel: {
      ...userActViewPluginOptions?.babel,
      exclude: [
        ...(userActViewPluginOptions?.babel?.exclude ?? []),
        `${cacheDir}/`
      ]
    }
  })

  const processClientJS = (code: string, id: string) => {
    return scriptClientRE.test(code)
      ? code.replace(scriptClientRE, (_, content) => {
          if (ssr && clientJSMap) clientJSMap[id] = content
          return `\n`.repeat(_.split('\n').length - 1)
        })
      : code
  }

  let siteData = site
  let allDeadLinks: MarkdownPageResult['deadLinks'] = []
  let config: ResolvedConfig
  let importerMap: Record<string, Set<string> | undefined> = {}

  const vitePressPlugin: Plugin = {
    name: 'vitepress',

    async configResolved(resolvedConfig) {
      config = resolvedConfig
      // pre-resolve git timestamps
      if (lastUpdated) await cacheAllGitTimestamps(srcDir)
      markdownToPage = await createMarkdownPageRenderFn(
        srcDir,
        markdown,
        config.base,
        lastUpdated,
        cleanUrls,
        siteConfig
      )
    },

    config() {
      const baseConfig: UserConfig = {
        resolve: {
          alias: resolveAliases(siteConfig.root, ssr)
        },
        define: {
          __VP_LOCAL_SEARCH__: site.themeConfig?.search?.provider === 'local',
          __ALGOLIA__:
            site.themeConfig?.search?.provider === 'algolia' ||
            !!site.themeConfig?.algolia, // legacy
          __CARBON__: !!site.themeConfig?.carbonAds,
          __ASSETS_DIR__: JSON.stringify(siteConfig.assetsDir),
          __DEV__: JSON.stringify(
            !!process.env.DEBUG || process.env.NODE_ENV !== 'production'
          )
        },
        optimizeDeps: {
          // force include the ActView runtime to avoid duplicated copies when
          // linked and optimized
          include: [
            'actview',
            '@actview/jsx',
            '@actview/reactivity',
            '@actview/runtime-core',
            '@actview/runtime-dom',
            '@actview/components'
          ].filter((d) => d != null),
          exclude: ['@docsearch/js', '@docsearch/sidepanel-js', 'vitepress']
        },
        server: {
          fs: {
            allow: [
              DIST_CLIENT_PATH,
              srcDir,
              searchForWorkspaceRoot(process.cwd())
            ]
          }
        },
        vitepress: siteConfig
      }
      return userViteConfig
        ? mergeConfig(baseConfig, userViteConfig)
        : baseConfig
    },

    resolveId(id, importer, resolveOptions) {
      // Generated page modules are virtual and have no filesystem directory.
      // Resolve their script-block relative imports against the originating
      // Markdown file so `import Counter from './Counter'` works like it
      // would in the .md file itself.
      if (
        importer?.startsWith(RESOLVED_VIRTUAL_PAGE_PREFIX) &&
        (id.startsWith('./') || id.startsWith('../'))
      ) {
        const file = fromVirtualPageId(importer)
        if (file) {
          return this.resolve(
            path.resolve(path.dirname(file), id),
            file,
            Object.assign({ skipSelf: true }, resolveOptions)
          )
        }
      }
      if (id.startsWith(VIRTUAL_PAGE_PREFIX)) {
        return '\0' + id
      }
      if (id === SITE_DATA_ID) {
        return SITE_DATA_REQUEST_PATH
      }
      if (startsWithThemeRE.test(id)) {
        return this.resolve(
          siteConfig.themeDir + id.slice(6),
          importer,
          Object.assign({ skipSelf: true }, resolveOptions)
        )
      }
    },

    load(id) {
      if (id.startsWith(RESOLVED_VIRTUAL_PAGE_PREFIX)) {
        const file = fromVirtualPageId(id)
        const code = file == null ? undefined : pageModuleSources.get(file)
        if (code == null) {
          throw new Error(
            `[vitepress] Markdown page module "${id}" was loaded before its source was transformed`
          )
        }
        return code
      }
      if (id === SITE_DATA_REQUEST_PATH) {
        let data = siteData
        // head info is not needed by the client in production build
        if (config.command === 'build') {
          data = { ...siteData, head: [] }
          // in production client build, the data is inlined on each page
          // to avoid config changes invalidating every chunk.
          if (!ssr) {
            return `export default window.__VP_SITE_DATA__`
          }
        }
        data = serializeFunctions(data)
        return `${deserializeFunctions};export default deserializeFunctions(JSON.parse(${JSON.stringify(JSON.stringify(data))}))`
      }
    },

    async transform(code, id) {
      if (docsearchRE.test(normalizePath(id))) {
        return code.replaceAll('[data-theme=dark]', '.dark')
      }
      const file = id.split('?')[0]
      if (file.endsWith('.md')) {
        const relativePath = path.posix.relative(slash(srcDir), slash(file))
        const page = await markdownToPage(code, file, config.publicDir)
        const { deadLinks, includes, pageData } = page
        allDeadLinks.push(...deadLinks)
        if (includes.length) {
          includes.forEach((i) => {
            ;(importerMap[slash(i)] ??= new Set()).add(relativePath)
            this.addWatchFile(i)
          })
        }
        if (
          this.environment.mode === 'dev' &&
          this.environment.name === 'client'
        ) {
          logDeadLinks(deadLinks, siteConfig.logger, true)
          const payload: PageDataPayload = {
            path: `/${siteConfig.rewrites.map[relativePath] || relativePath}`,
            pageData
          }
          // notify the client to update page data
          this.environment.hot.send({
            type: 'custom',
            event: 'vitepress:pageData',
            data: payload
          })
        }
        const compiled = await compilePage(page, {
          id: file,
          siteConfig,
          ssr
        })
        const source = processClientJS(compiled.code, file)
        pageModuleSources.set(file, source)
        const virtualId = toVirtualPageId(file)
        // HMR: force the virtual page module to reload with the new generated
        // TSX on the next request. The actual .md module remains the facade and
        // keeps VitePress' existing page chunk identification.
        const virtualModuleId = '\0' + virtualId
        const moduleGraph = (this.environment as any)?.moduleGraph
        const virtualModule = moduleGraph?.getModuleById?.(virtualModuleId)
        if (virtualModule) {
          moduleGraph.invalidateModule(virtualModule)
        }
        return [
          `export * from ${JSON.stringify(virtualId)}`,
          `export { default } from ${JSON.stringify(virtualId)}`
        ].join('\n')
      }
    },

    renderStart() {
      if (allDeadLinks.length > 0) {
        logDeadLinks(allDeadLinks, siteConfig.logger)
        siteConfig.logger.info(
          c.cyan(
            '\nIf this is expected, you can disable this check via config. Refer: https://vitepress.dev/reference/site-config#ignoredeadlinks\n'
          )
        )
        throw new Error(`${allDeadLinks.length} dead link(s) found.`)
      }
    },

    configureServer(server) {
      if (configPath) {
        server.watcher.add(configPath)
        configDeps.forEach((file) => server.watcher.add(file))
      }

      // serve our index.html after vite history fallback
      return () => {
        server.middlewares.use(async (req, res, next) => {
          const url = req.url && cleanUrl(req.url)
          if (url?.endsWith('.html')) {
            res.statusCode = 200
            res.setHeader('Content-Type', 'text/html')
            let html = `\
<!DOCTYPE html>
<html>
  <head>
    <title></title>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <meta name="description" content="">
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/@fs/${APP_PATH}/${
      fs.existsSync(path.join(APP_PATH, 'index.ts')) ? 'index.ts' : 'index.js'
    }"></script>
  </body>
</html>`
            html = await server.transformIndexHtml(url, html, req.originalUrl)
            res.end(html)
            return
          }
          next()
        })
      }
    },

    generateBundle: {
      order: ssr ? null : 'post',
      handler(_options, bundle) {
        if (ssr) {
          this.emitFile({
            type: 'asset',
            fileName: 'package.json',
            source: '{ "private": true, "type": "module" }'
          })
          return
        }

        // client build:
        // for each .md entry chunk, adjust its name to its correct path.
        for (const chunk of Object.values(bundle)) {
          if (isPageChunk(chunk)) {
            // record page -> hash relations
            const hash = chunk.fileName.match(hashRE)![1]
            pageToHashMap![chunk.name.toLowerCase()] = hash
          }
        }
      }
    },

    async hotUpdate({ file, type }) {
      if (this.environment.name !== 'client') return
      const relativePath = path.posix.relative(srcDir, file)

      // update pages, dynamicRoutes and rewrites on md file creation / deletion
      if (file.endsWith('.md') && type !== 'update') {
        await resolvePages(siteConfig)
      }

      if (type === 'delete') {
        delete importerMap[relativePath]
      }

      if (
        file === configPath ||
        configDeps.includes(file) ||
        isAdditionalConfigFile(file)
      ) {
        siteConfig.logger.info(
          c.green(
            `${path.relative(process.cwd(), file)} changed, restarting server...\n`
          ),
          { clear: true, timestamp: true }
        )

        return restartServer?.()
      }

      if (themeRE.test(relativePath) && type !== 'update') {
        siteConfig.themeDir =
          type === 'create' ? path.posix.dirname(file) : DEFAULT_THEME_PATH
        siteConfig.logger.info(c.green('page reload ') + c.dim(relativePath), {
          clear: true,
          timestamp: true
        })
        this.environment.moduleGraph.invalidateAll()
        this.environment.hot.send({ type: 'full-reload' })
        return []
      }
    }
  }

  const hmrFix: Plugin = {
    name: 'vitepress:hmr-fix',
    async hotUpdate({ file, modules: existingMods }) {
      if (this.environment.name !== 'client') return
      const modules: EnvironmentModuleNode[] = []

      if (file.endsWith('.md')) {
        const mod = this.environment.moduleGraph.getModuleById(file)
        mod && modules.push(mod)
      }

      importerMap[slash(file)]?.forEach((relativePath) => {
        clearPageCache(relativePath)
        const mod = this.environment.moduleGraph.getModuleById(
          path.posix.join(srcDir, relativePath)
        )
        mod && modules.push(mod)
      })

      return modules.length ? [...existingMods, ...modules] : undefined
    }
  }

  return [
    vitePressPlugin,
    rewritesPlugin(siteConfig),
    jsxScopedPlugin({
      scopedAttr: (hash) => ['scopedId', `data-v-${hash}`]
    }),
    actview,
    hmrFix,
    webFontsPlugin(siteConfig.useWebFonts),
    ...(userViteConfig?.plugins || []),
    await localSearchPlugin(siteConfig),
    staticDataPlugin,
    await dynamicRoutesPlugin(siteConfig)
  ]
}

function logDeadLinks(
  deadLinks: MarkdownPageResult['deadLinks'],
  logger: SiteConfig['logger'],
  devMode = false
) {
  const logged = new Set<string>()
  deadLinks.forEach(({ url, file, line }, i) => {
    const location = line == null ? file : `${file}:${line}`
    const key = `${location}:::${url}`
    if (logged.has(key)) return
    logged.add(key)
    const prefix = '\n'.repeat(i === 0 ? (devMode ? 1 : 2) : 0)
    logger.warn(
      c.yellow(
        `${prefix}(!) Found dead link ${c.cyan(url)} in file ${c.white(c.dim(location))}`
      )
    )
  })
}
