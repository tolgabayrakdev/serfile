import { useEffect, useRef, useCallback } from 'react'

const WS_URL = import.meta.env.VITE_WS_URL || `ws://${location.host}`

export function useWebSocket({ onMessage, serverId = null }) {
  const socketRef = useRef(null)
  const onMessageRef = useRef(onMessage)
  onMessageRef.current = onMessage

  const send = useCallback((data) => {
    const sock = socketRef.current
    if (sock?.readyState === WebSocket.OPEN) sock.send(JSON.stringify(data))
  }, [])

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) return

    const ws = new WebSocket(`${WS_URL}?type=dashboard`)
    socketRef.current = ws

    ws.onopen = () => {
      ws.send(JSON.stringify({ type: 'auth', token }))
    }

    ws.onmessage = (e) => {
      let msg
      try { msg = JSON.parse(e.data) } catch { return }

      // auth_ok geldikten sonra subscribe gönder
      if (msg.type === 'auth_ok' && serverId) {
        ws.send(JSON.stringify({ type: 'subscribe', serverId }))
      }

      onMessageRef.current(msg)
    }

    return () => {
      if (serverId && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'unsubscribe', serverId }))
      }
      ws.close()
    }
  }, [serverId])

  return { send }
}
