import 'dotenv/config'

export default Object.freeze({
  apiWsUrl: process.env.API_WS_URL || 'ws://localhost:4000',
  apiKey: process.env.API_KEY || '',
  metricsIntervalMs: parseInt(process.env.METRICS_INTERVAL_MS) || 5000,
  logLevel: process.env.LOG_LEVEL || 'info',
})
