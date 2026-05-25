import { Router } from 'express'
import { body } from 'express-validator'
import * as controller from './auth.controller.js'

const router = Router()

const validateAuth = [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
]

router.post('/register', validateAuth, controller.register)
router.post('/login', validateAuth, controller.login)

export default router
