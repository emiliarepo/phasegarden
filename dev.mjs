import { execFile } from 'node:child_process'
import { createServer } from 'node:http'

const server = createServer((request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost')
  if (pathname !== '/' && pathname !== '/compare') {
    response.writeHead(404).end()
    return
  }

  const args = ['build.mjs', '--stdout']
  if (pathname === '/compare') args.push('--compare')
  execFile(process.execPath, args, { maxBuffer: 16 * 1024 * 1024 }, (error, html, stderr) => {
    if (error) {
      response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' }).end(stderr || error.message)
      return
    }
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' })
    response.end(html)
  })
})

server.listen(5173, '127.0.0.1', () => console.log('Phase Garden at http://127.0.0.1:5173'))
