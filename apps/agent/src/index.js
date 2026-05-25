import 'dotenv/config'
import config from './config/index.js'
import logger from './logger/index.js'
import { connect } from './transport/wsClient.js'
import { startScheduler } from './scheduler.js'

if (!config.apiKey) {
  logger.error('API_KEY is not set in .env')
  process.exit(1)
}

logger.info(`Starting agent — connecting to ${config.apiWsUrl}`)
connect()
startScheduler()
