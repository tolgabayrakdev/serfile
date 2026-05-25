import db from '../../config/db.js'
import redis from '../../config/redis.js'

export async function saveMetric({ serverId, cpuUsage, ramUsage, diskUsage, uptime }) {
  const [metric] = await db('metrics')
    .insert({ server_id: serverId, cpu_usage: cpuUsage, ram_usage: ramUsage, disk_usage: diskUsage, uptime })
    .returning('*')

  await db('servers').where({ id: serverId }).update({ last_seen: new Date(), status: 'online' })

  await redis.setex(`metrics:${serverId}`, 60, JSON.stringify(metric))

  return metric
}

export async function getRecentMetrics(serverId, limit = 100) {
  return db('metrics')
    .where({ server_id: serverId })
    .orderBy('recorded_at', 'desc')
    .limit(limit)
}

export async function getMetricsSince(serverId, since) {
  return db('metrics')
    .where({ server_id: serverId })
    .where('recorded_at', '>=', since)
    .orderBy('recorded_at', 'asc')
}

export async function getLatestMetric(serverId) {
  const cached = await redis.get(`metrics:${serverId}`)
  if (cached) return JSON.parse(cached)
  return db('metrics').where({ server_id: serverId }).orderBy('recorded_at', 'desc').first()
}
