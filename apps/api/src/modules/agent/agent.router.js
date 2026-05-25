import { Router } from 'express'
import { createReadStream } from 'fs'
import { fileURLToPath } from 'url'
import path from 'path'

const router = Router()
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const installScriptPath = path.resolve(__dirname, '../../../../agent/install.sh')

// Convenience endpoint — script'in kendisi GitHub raw URL'den de alınabilir
router.get('/install.sh', (req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  createReadStream(installScriptPath).on('error', () => {
    res.status(404).send('install.sh not found')
  }).pipe(res)
})

export default router
