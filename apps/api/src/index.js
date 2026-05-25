import 'dotenv/config'
import http from 'http'
import app from './app.js'
import { createWsServer } from './websocket/wsServer.js'
import { startHeartbeatMonitor } from './jobs/heartbeatMonitor.js'
import db from './config/db.js'
import redis from './config/redis.js'
import logger from './logger/index.js'
import config from './config/index.js'

async function main() {
  await db.raw('SELECT 1')
  logger.info('PostgreSQL connected')

  await redis.ping()
  logger.info('Redis connected')

  const server = http.createServer(app)
  createWsServer(server)
  startHeartbeatMonitor()

  server.listen(config.port, () => {
    logger.info(`API listening on port ${config.port}`)
  })
}

main().catch((err) => {
  logger.error('Startup failed', { err: err.message })
  process.exit(1)
})
