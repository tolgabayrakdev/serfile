import { WebSocket } from 'ws'
import config from '../config/index.js'
import logger from '../logger/index.js'

let socket = null
let reconnectDelay = 2000
const MAX_DELAY = 60000

function connect() {
  const url = `${config.apiWsUrl}?type=agent&apiKey=${config.apiKey}`
  socket = new WebSocket(url)

  socket.on('open', () => {
    reconnectDelay = 2000
    logger.info('Connected to API')
  })

  socket.on('close', (code, reason) => {
    socket = null
    logger.warn(`Disconnected (${code}). Reconnecting in ${reconnectDelay / 1000}s...`)
    setTimeout(connect, reconnectDelay)
    reconnectDelay = Math.min(reconnectDelay * 2 + Math.random() * 1000, MAX_DELAY)
  })

  socket.on('error', (err) => {
    logger.error('WebSocket error', { err: err.message })
  })
}

export function isConnected() {
  return socket?.readyState === WebSocket.OPEN
}

export function send(data) {
  if (isConnected()) socket.send(data)
}

export { connect }
