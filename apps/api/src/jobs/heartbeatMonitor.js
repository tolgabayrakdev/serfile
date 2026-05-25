import db from '../config/db.js'
import config from '../config/index.js'
import { broadcast } from '../websocket/broadcaster.js'
import { getConnectedAgents } from '../websocket/agentHandler.js'
import logger from '../logger/index.js'

export function startHeartbeatMonitor() {
  setInterval(async () => {
    try {
      const cutoff = new Date(Date.now() - config.heartbeatTimeoutMs)
      const connectedIds = [...getConnectedAgents().keys()]

      const query = db('servers').where('status', 'online').where('last_seen', '<', cutoff)
      if (connectedIds.length) query.whereNotIn('id', connectedIds)

      const stale = await query.update({ status: 'offline' }, ['id'])

      for (const { id } of stale) {
        broadcast(id, { type: 'status', serverId: id, status: 'offline' })
        logger.warn(`Server ${id} marked offline by heartbeat monitor`)
      }
    } catch (err) {
      logger.error('Heartbeat monitor error', { err: err.message })
    }
  }, 15000)
}
