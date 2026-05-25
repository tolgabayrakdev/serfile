import { Router } from 'express'
import { body } from 'express-validator'
import auth from '../../middleware/auth.js'
import * as controller from './servers.controller.js'

const router = Router()

router.use(auth)

router.get('/', controller.list)
router.get('/:id', controller.get)
router.post('/', [body('name').notEmpty(), body('hostname').notEmpty()], controller.create)
router.delete('/:id', controller.remove)

export default router
