import { getServerByApiKey, setStatus } from '../modules/servers/servers.service.js'
import { saveMetric } from '../modules/metrics/metrics.service.js'
import { broadcast } from './broadcaster.js'
import logger from '../logger/index.js'

const connectedAgents = new Map()

export function getConnectedAgents() {
  return connectedAgents
}

export async function handleAgent(socket, url) {
  const apiKey = url.searchParams.get('apiKey')
  if (!apiKey) return socket.close(4001, 'Missing apiKey')

  const server = await getServerByApiKey(apiKey).catch(() => null)
  if (!server) return socket.close(4001, 'Unauthorized')

  const serverId = server.id
  connectedAgents.set(serverId, socket)
  await setStatus(serverId, 'online')
  broadcast(serverId, { type: 'status', serverId, status: 'online' })
  logger.info(`Agent connected: ${server.name} (id=${serverId})`)

  socket.on('message', async (raw) => {
    let data
    try {
      data = JSON.parse(raw)
    } catch {
      return
    }
    if (data.type !== 'metric') return

    try {
      const metric = await saveMetric({
        serverId,
        cpuUsage: data.cpuUsage,
        ramUsage: data.ramUsage,
        diskUsage: data.diskUsage,
        uptime: data.uptime,
      })
      broadcast(serverId, { type: 'metric', serverId, data: metric })
    } catch (err) {
      logger.error('Failed to save metric', { err: err.message })
    }
  })

  const cleanup = async () => {
    connectedAgents.delete(serverId)
    await setStatus(serverId, 'offline').catch(() => {})
    broadcast(serverId, { type: 'status', serverId, status: 'offline' })
    logger.info(`Agent disconnected: ${server.name} (id=${serverId})`)
  }

  socket.on('close', cleanup)
  socket.on('error', cleanup)
}
