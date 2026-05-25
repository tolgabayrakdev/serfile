import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import authRouter from './modules/auth/auth.router.js'
import serversRouter from './modules/servers/servers.router.js'
import metricsRouter from './modules/metrics/metrics.router.js'
import agentRouter from './modules/agent/agent.router.js'
import errorHandler from './middleware/errorHandler.js'

const app = express()

app.use(helmet())
app.use(cors())
app.use(morgan('dev'))
app.use(express.json())

app.use('/api/auth', authRouter)
app.use('/api/servers', serversRouter)
app.use('/api/metrics', metricsRouter)
app.use('/', agentRouter)

app.use(errorHandler)

export default app
