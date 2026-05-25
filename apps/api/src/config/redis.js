import Redis from 'ioredis'
import config from './index.js'
import logger from '../logger/index.js'

const redis = new Redis({ host: config.redis.host, port: config.redis.port })

redis.on('error', (err) => logger.error('Redis error', { err: err.message }))

export default redis
