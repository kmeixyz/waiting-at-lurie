import { createServer, defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Each Phosphor icon carries six weights and the package offers no smaller import.
// Icon.tsx only draws bold and fill, so leave the other four out of the build.
const iconWeights = ['bold', 'fill']
const trimIcons: Plugin = {
  name: 'trim-icon-weights',
  apply: 'build',
  transform(code, id) {
    if (!/@phosphor-icons\/react\/dist\/defs\/\w+\.es\.js$/.test(id)) return
    const entries = [...code.matchAll(/^ {2}\[\n {4}"(\w+)",\n[\s\S]*?^ {2}\],?\n/gm)]
    if (entries.length !== 6) this.error(`Expected six icon weights in ${id}. Has @phosphor-icons/react changed its format?`)
    return { code: entries.reduce((kept, [entry, weight]) => iconWeights.includes(weight) ? kept : kept.replace(entry, ''), code), map: null }
  },
}

// Put the game shelf in the page itself, so it shows before the app's code has downloaded.
const prebuildShelf: Plugin = {
  name: 'prebuild-shelf',
  apply: 'build',
  transformIndexHtml: {
    order: 'pre',
    async handler(html) {
      const server = await createServer({ configFile: false, plugins: [react()], appType: 'custom', logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } })
      try {
        const { shelfHtml } = await server.ssrLoadModule('/src/prebuild.tsx')
        const filled = html.replace('<div id="root"></div>', () => `<div id="root">${shelfHtml()}</div>`)
        if (filled === html) this.error('index.html has no empty #root to fill.')
        return filled
      } finally { await server.close() }
    },
  },
}

export default defineConfig({
  plugins: [react(), trimIcons, prebuildShelf],
  server: {
    // Listen on all interfaces so phones on the same Wi-Fi can open the Network URL.
    host: true,
    port: 5173,
    // Fail clearly if another checkout is already serving this port.
    strictPort: true,
    open: true,
  },
})
