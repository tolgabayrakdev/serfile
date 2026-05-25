import jwt from 'jsonwebtoken'
import config from '../config/index.js'
import { getLatestMetric } from '../modules/metrics/metrics.service.js'
import { subscribe, unsubscribe } from './broadcaster.js'
import logger from '../logger/index.js'

export function handleDashboard(socket) {
  let authenticated = false
  const subscriptions = new Set()

  const authTimeout = setTimeout(() => {
    if (!authenticated) socket.close(4001, 'Auth timeout')
  }, 5000)

  socket.on('message', async (raw) => {
    let msg
    try {
      msg = JSON.parse(raw)
    } catch {
      return
    }

    if (!authenticated) {
      if (msg.type !== 'auth') return socket.close(4001, 'Expected auth')
      try {
        jwt.verify(msg.token, config.jwtSecret)
        authenticated = true
        clearTimeout(authTimeout)
        socket.send(JSON.stringify({ type: 'auth_ok' }))
      } catch {
        socket.close(4001, 'Invalid token')
      }
      return
    }

    if (msg.type === 'subscribe' && msg.serverId) {
      const sid = msg.serverId
      subscribe(sid, socket)
      subscriptions.add(sid)
      const latest = await getLatestMetric(sid).catch(() => null)
      if (latest) socket.send(JSON.stringify({ type: 'init', serverId: sid, data: latest }))
    }

    if (msg.type === 'unsubscribe' && msg.serverId) {
      unsubscribe(msg.serverId, socket)
      subscriptions.delete(msg.serverId)
    }
  })

  const cleanup = () => {
    clearTimeout(authTimeout)
    for (const sid of subscriptions) unsubscribe(sid, socket)
    logger.info('Dashboard client disconnected')
  }

  socket.on('close', cleanup)
  socket.on('error', cleanup)
}
