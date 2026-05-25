import { WebSocketServer } from 'ws'
import { handleAgent } from './agentHandler.js'
import { handleDashboard } from './dashboardHandler.js'
import logger from '../logger/index.js'

export function createWsServer(httpServer) {
  const wss = new WebSocketServer({ server: httpServer })

  wss.on('connection', (socket, req) => {
    const url = new URL(req.url, 'http://localhost')
    const type = url.searchParams.get('type')

    if (type === 'agent') {
      handleAgent(socket, url)
    } else if (type === 'dashboard') {
      handleDashboard(socket)
    } else {
      socket.close(1008, 'Unknown client type')
    }
  })

  logger.info('WebSocket server attached')
  return wss
}
