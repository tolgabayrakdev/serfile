import { Router } from 'express'
import auth from '../../middleware/auth.js'
import * as controller from './metrics.controller.js'

const router = Router()

router.use(auth)

router.get('/:serverId', controller.getRecent)
router.get('/:serverId/latest', controller.getLatest)

export default router
