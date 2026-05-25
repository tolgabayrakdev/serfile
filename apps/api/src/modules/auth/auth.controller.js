import { validationResult } from 'express-validator'
import * as authService from './auth.service.js'

export async function register(req, res, next) {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() })
  try {
    const { token, user } = await authService.register(req.body.email, req.body.password)
    res.status(201).json({ token, user })
  } catch (err) {
    next(err)
  }
}

export async function login(req, res, next) {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() })
  try {
    const { token, user } = await authService.login(req.body.email, req.body.password)
    res.json({ token, user })
  } catch (err) {
    next(err)
  }
}
