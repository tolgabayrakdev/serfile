import 'dotenv/config'

export default Object.freeze({
  port: parseInt(process.env.PORT) || 4000,
  jwtSecret: process.env.JWT_SECRET || 'dev_secret_change_me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME || 'serfile',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
  },
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT) || 6379,
  },
  heartbeatTimeoutMs: parseInt(process.env.HEARTBEAT_TIMEOUT_MS) || 30000,
  metricsIntervalMs: parseInt(process.env.METRICS_INTERVAL_MS) || 5000,
  logLevel: process.env.LOG_LEVEL || 'info',
})
