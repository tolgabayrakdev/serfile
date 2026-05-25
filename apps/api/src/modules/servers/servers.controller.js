import { validationResult } from 'express-validator'
import * as serversService from './servers.service.js'

export async function list(req, res, next) {
  try {
    const servers = await serversService.listServers()
    res.json(servers)
  } catch (err) {
    next(err)
  }
}

export async function get(req, res, next) {
  try {
    const server = await serversService.getServer(req.params.id)
    res.json(server)
  } catch (err) {
    next(err)
  }
}

export async function create(req, res, next) {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() })
  try {
    const server = await serversService.createServer(req.body)
    res.status(201).json(server)
  } catch (err) {
    next(err)
  }
}

export async function remove(req, res, next) {
  try {
    await serversService.deleteServer(req.params.id)
    res.status(204).end()
  } catch (err) {
    next(err)
  }
}
