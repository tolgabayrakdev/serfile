import { v4 as uuidv4 } from 'uuid'
import db from '../../config/db.js'

export async function listServers() {
  return db('servers').select('*').orderBy('created_at', 'desc')
}

export async function getServer(id) {
  const server = await db('servers').where({ id }).first()
  if (!server) {
    const err = new Error('Server not found')
    err.status = 404
    throw err
  }
  return server
}

export async function getServerByApiKey(apiKey) {
  return db('servers').where({ api_key: apiKey }).first()
}

export async function createServer({ name, hostname }) {
  const [server] = await db('servers')
    .insert({ name, hostname, api_key: uuidv4(), status: 'offline' })
    .returning('*')
  return server
}

export async function deleteServer(id) {
  const deleted = await db('servers').where({ id }).delete()
  if (!deleted) {
    const err = new Error('Server not found')
    err.status = 404
    throw err
  }
}

export async function setStatus(id, status) {
  await db('servers').where({ id }).update({ status, last_seen: new Date() })
}
