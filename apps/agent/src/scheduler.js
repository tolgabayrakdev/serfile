import config from './config/index.js'
import logger from './logger/index.js'
import { getCpuUsage } from './collectors/cpu.js'
import { getRamUsage } from './collectors/ram.js'
import { getDiskUsage } from './collectors/disk.js'
import { getUptime, getHostname } from './collectors/system.js'
import { isConnected, send } from './transport/wsClient.js'

export function startScheduler() {
  setInterval(async () => {
    if (!isConnected()) return
    try {
      const [cpuUsage, diskUsage] = await Promise.all([getCpuUsage(), getDiskUsage()])
      const payload = {
        type: 'metric',
        cpuUsage,
        ramUsage: getRamUsage(),
        diskUsage,
        uptime: getUptime(),
        hostname: getHostname(),
        timestamp: Date.now(),
      }
      send(JSON.stringify(payload))
    } catch (err) {
      logger.error('Collector error', { err: err.message })
    }
  }, config.metricsIntervalMs)
}
