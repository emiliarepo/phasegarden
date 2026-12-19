import { worldBars } from './src/audio/conductor.js'
import { captureCalls } from './src/audio/calls.js'
import { pulse } from './src/audio/programs.js'
import { hooks } from './src/audio/parts.js'
import { build } from 'esbuild'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

process.chdir(import.meta.dirname)
const read = (file) => readFileSync('src/' + file, 'utf8')
async function bundle(entry, define = {}) {
  const result = await build({
    absWorkingDir: import.meta.dirname,
    entryPoints: ['src/' + entry + '.js'],
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: 'es2022',
    write: false,
    define,
  })
  return result.outputFiles[0].text
}

const app = await bundle('app', {
  PROGRAMS: JSON.stringify(
    [pulse, ...hooks].map((fn) => ({
      source: fn.toString(),
      calls: fn === pulse ? null : captureCalls(fn),
    })),
  ),
  WORLD_STILLS: JSON.stringify(
    Array.from(
      { length: 8 },
      (_, i) => 'data:image/webp;base64,' + readFileSync('src/ui/worlds/' + i + '.webp', 'base64'),
    ),
  ),
  GARDEN_WORKLET: JSON.stringify(await bundle('audio/worklet')),
  BANK_WORKER: JSON.stringify(await bundle('audio/bank-worker')),
  SAVE_WORKER: JSON.stringify(await bundle('audio/save-worker')),
  COMPARE: String(process.argv.includes('--compare')),
})
const html = read('index.html')
  .replace('{{worldBars}}', String(worldBars))
  .replace(
    '/*STYLE*/',
    () => read('style.css') + read('ui/score.css') + read('ui/perform.css') + read('ui/world-menu.css'),
  )
  .replace('/*CODE*/', () => app)
if (process.argv.includes('--stdout')) {
  process.stdout.write(html)
} else {
  const portable = process.argv.includes('--portable')
  const directory = portable ? 'portable' : 'dist'
  const page = process.argv.includes('--compare') ? 'Compare.html' : 'Phase Garden.html'
  mkdirSync(directory, { recursive: true })
  const output = directory + '/' + (portable ? page : 'index.html')
  writeFileSync(output, html)
  console.log(output, Buffer.byteLength(html))
}
