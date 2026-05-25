import { WebSocket } from 'ws'

const subscribers = new Map()

export function subscribe(serverId, socket) {
  if (!subscribers.has(serverId)) subscribers.set(serverId, new Set())
  subscribers.get(serverId).add(socket)
}

export function unsubscribe(serverId, socket) {
  subscribers.get(serverId)?.delete(socket)
}

export function broadcast(serverId, payload) {
  const sockets = subscribers.get(serverId)
  if (!sockets?.size) return
  const msg = JSON.stringify(payload)
  for (const sock of sockets) {
    if (sock.readyState === WebSocket.OPEN) sock.send(msg)
    else sockets.delete(sock)
  }
}

export function broadcastAll(payload) {
  const msg = JSON.stringify(payload)
  for (const sockets of subscribers.values()) {
    for (const sock of sockets) {
      if (sock.readyState === WebSocket.OPEN) sock.send(msg)
    }
  }
}
