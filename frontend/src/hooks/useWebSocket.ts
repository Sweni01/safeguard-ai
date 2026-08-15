import { useEffect, useRef, useState, useCallback } from 'react'
import type { LiveUpdatePayload } from '../types'

type MessageHandler = (payload: LiveUpdatePayload) => void

interface UseWebSocketOptions {
  onMessage?: MessageHandler
  onOpen?: () => void
  onClose?: () => void
  enabled?: boolean
}

export function useWebSocket(url: string, options: UseWebSocketOptions = {}) {
  const { onMessage, onOpen, onClose, enabled = true } = options
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [reconnectCount, setReconnectCount] = useState(0)

  const connect = useCallback(() => {
    if (!enabled) return
    const token = localStorage.getItem('access_token')
    const wsUrl = token ? `${url}?token=${token}` : url
    const ws = new WebSocket(wsUrl)
    wsRef.current = ws

    ws.onopen = () => {
      setIsConnected(true)
      setReconnectCount(0)
      onOpen?.()
    }

    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data) as LiveUpdatePayload
        onMessage?.(payload)
      } catch {
        // ignore malformed frames
      }
    }

    ws.onclose = () => {
      setIsConnected(false)
      onClose?.()
      // Reconnect with back-off
      if (enabled) {
        const delay = Math.min(1000 * 2 ** reconnectCount, 30000)
        reconnectTimeoutRef.current = setTimeout(() => {
          setReconnectCount((c) => c + 1)
          connect()
        }, delay)
      }
    }

    ws.onerror = () => {
      ws.close()
    }
  }, [url, enabled, onMessage, onOpen, onClose, reconnectCount])

  useEffect(() => {
    connect()
    return () => {
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current)
      wsRef.current?.close()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled])

  const send = useCallback((data: unknown) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data))
    }
  }, [])

  return { isConnected, send }
}
