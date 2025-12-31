import { createServer } from 'http'
import { parse } from 'url'
import next from 'next'
import { Server } from 'socket.io'
import { initSocketIO } from './src/lib/websocket/server'
import { setSocketIO } from './src/lib/websocket/instance'

const dev = process.env.NODE_ENV !== 'production'
const hostname = 'localhost'
const port = parseInt(process.env.PORT || '3000', 10)

const app = next({ dev, hostname, port })
const handle = app.getRequestHandler()

app.prepare().then(() => {
  const httpServer = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url!, true)
      await handle(req, res, parsedUrl)
    } catch (err) {
      console.error('Error occurred handling', req.url, err)
      res.statusCode = 500
      res.end('internal server error')
    }
  })

  // Socket.IO server
  const io = new Server(httpServer, {
    path: process.env.SOCKET_IO_PATH || '/api/socket',
    cors: {
      origin: dev ? '*' : process.env.NEXTAUTH_URL,
      methods: ['GET', 'POST'],
    },
  })

  // Initialize socket handlers
  initSocketIO(io)
  setSocketIO(io)

  httpServer
    .once('error', (err) => {
      console.error(err)
      process.exit(1)
    })
    .listen(port, () => {
      console.log(`> Ready on http://${hostname}:${port}`)
    })
})
