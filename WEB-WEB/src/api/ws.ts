/** WebSocket 客户端(Apix envelope: {action, data}),心跳+指数退避。 */
export type WsEnvelope = { action: string; data?: any }
type Handler = (env: WsEnvelope) => void

export class ApixWS {
  private ws: WebSocket | null = null
  private url: string
  private closedByUser = false
  private attempt = 0
  private heartbeat: number | null = null
  private reconnectTimer: number | null = null
  private handlers: { onopen?: () => void; onclose?: () => void; onerror?: (e: any) => void; onmessage?: Handler } = {}

  constructor(url: string) { this.url = url }

  on(name: 'open' | 'close' | 'error' | 'message', fn: any) {
    ;(this.handlers as any)[`on${name}`] = fn
  }

  connect() {
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) return
    this.closedByUser = false
    this.ws = new WebSocket(this.url)
    this.ws.onopen = () => {
      this.attempt = 0
      this.startHeartbeat()
      this.handlers.onopen?.()
    }
    this.ws.onmessage = (e) => {
      let env: WsEnvelope
      try { env = JSON.parse(e.data) } catch { return }
      if (env.action === 'pong' || env.action === 'heartbeat') return
      this.handlers.onmessage?.(env)
    }
    this.ws.onerror = (e) => { this.handlers.onerror?.(e) }
    this.ws.onclose = () => {
      this.stopHeartbeat()
      this.handlers.onclose?.()
      if (!this.closedByUser) this.scheduleReconnect()
    }
  }

  private startHeartbeat() {
    this.stopHeartbeat()
    this.heartbeat = window.setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify({ action: 'ping' }))
    }, 25_000)
  }
  private stopHeartbeat() {
    if (this.heartbeat != null) { clearInterval(this.heartbeat); this.heartbeat = null }
  }

  private scheduleReconnect() {
    if (this.reconnectTimer != null) return
    const delays = [1000, 2000, 4000, 8000, 15000, 30000]
    const delay = delays[Math.min(this.attempt, delays.length - 1)]
    this.attempt++
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null; this.connect()
    }, delay)
  }

  send(env: WsEnvelope) {
    if (this.ws?.readyState === WebSocket.OPEN) { this.ws.send(JSON.stringify(env)); return true }
    return false
  }

  close() {
    this.closedByUser = true
    this.stopHeartbeat()
    if (this.reconnectTimer != null) { clearTimeout(this.reconnectTimer); this.reconnectTimer = null }
    try { this.ws?.close() } catch { /* ignore */ }
    this.ws = null
  }
}

export function makeAgentWs(platform: string, clientId: string, token: string) {
  const base = (import.meta.env.VITE_API_BASE as string).replace(/^http/, 'ws')
  const url = `${base}/api/agent/ws/${platform}/${clientId}?token=${encodeURIComponent(token)}`
  return new ApixWS(url)
}
