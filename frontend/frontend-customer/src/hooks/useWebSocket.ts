import { useEffect, useRef } from 'react'
import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import { useWsStore } from '../store/wsStore'
import { useNotificationStore } from '../store/notificationStore'
import { useAuthStore } from '../store/authStore'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost'

export function useWebSocket() {
  const clientRef = useRef<Client | null>(null)
  const { setConnected } = useWsStore()
  const { addNotification } = useNotificationStore()
  const { isAuthenticated, accountId } = useAuthStore()

  useEffect(() => {
    if (!isAuthenticated || !accountId) return

    const stompClient = new Client({
      webSocketFactory: () => new SockJS(`${BASE_URL}/ws`),
      onConnect: () => {
        setConnected(true)
        stompClient.subscribe(`/topic/account/${accountId}/notifications`, (message) => {
          try {
            const notification = JSON.parse(message.body) as {
              id: string
              type: string
              title: string
              isRead: boolean
              createdAt: string
            }
            addNotification(notification)
          } catch {
            // ignore parse errors
          }
        })
      },
      onDisconnect: () => setConnected(false),
      reconnectDelay: 5000,
    })

    stompClient.activate()
    clientRef.current = stompClient

    return () => {
      stompClient.deactivate()
      setConnected(false)
    }
  }, [isAuthenticated, accountId, setConnected, addNotification])

  return clientRef.current
}
