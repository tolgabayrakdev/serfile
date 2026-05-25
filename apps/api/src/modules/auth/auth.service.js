import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import db from '../../config/db.js'
import config from '../../config/index.js'

export async function register(email, password) {
  const existing = await db('users').where({ email }).first()
  if (existing) {
    const err = new Error('Email already in use')
    err.status = 409
    throw err
  }
  const hash = await bcrypt.hash(password, 12)
  const [user] = await db('users').insert({ email, password_hash: hash }).returning(['id', 'email'])
  const token = jwt.sign({ id: user.id, email: user.email }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  })
  return { token, user }
}

export async function login(email, password) {
  const user = await db('users').where({ email }).first()
  if (!user) {
    const err = new Error('Invalid credentials')
    err.status = 401
    throw err
  }
  const valid = await bcrypt.compare(password, user.password_hash)
  if (!valid) {
    const err = new Error('Invalid credentials')
    err.status = 401
    throw err
  }
  const token = jwt.sign({ id: user.id, email: user.email }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  })
  return { token, user: { id: user.id, email: user.email } }
}
