/** Axios 客户端 + 拦截器。解 {code, data, message, traceId} 包装。 */
import axios, { AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios'

const baseURL = (import.meta.env.VITE_API_BASE as string) || 'http://localhost:5095'
const TOKEN_KEY = 'apix-web-auth-v1'

function readToken(): string {
  try {
    const raw = localStorage.getItem(TOKEN_KEY)
    if (raw) return JSON.parse(raw).token || ''
  } catch { /* ignore */ }
  return ''
}

export const api: AxiosInstance = axios.create({ baseURL, timeout: 15000 })

api.interceptors.request.use((cfg: InternalAxiosRequestConfig) => {
  const t = readToken()
  if (t) cfg.headers.set('Authorization', `Bearer ${t}`)
  return cfg
})

api.interceptors.response.use(
  (resp) => {
    const body = resp.data
    if (body && typeof body === 'object' && 'code' in body && 'data' in body) {
      if (body.code === 0) { resp.data = body.data; return resp }
      if (body.code === 401) {
        localStorage.removeItem(TOKEN_KEY)
        if (location.pathname !== '/login') location.href = '/login'
        return Promise.reject(new Error(body.message || 'unauthorized'))
      }
      return Promise.reject(new Error(body.message || `code=${body.code}`))
    }
    return resp
  },
  (err: AxiosError<any>) => {
    if (err.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY)
      if (location.pathname !== '/login') location.href = '/login'
    }
    const msg = err.response?.data?.message || err.message
    return Promise.reject(new Error(msg))
  },
)

export const USE_MOCK = (import.meta.env.VITE_USE_MOCK as string) !== 'false'

export async function get<T = any>(url: string, params?: any): Promise<T> {
  const r = await api.get(url, { params }); return r.data as T
}
export async function post<T = any>(url: string, body?: any): Promise<T> {
  const r = await api.post(url, body); return r.data as T
}
export async function patch<T = any>(url: string, body?: any): Promise<T> {
  const r = await api.patch(url, body); return r.data as T
}
export async function del<T = any>(url: string): Promise<T> {
  const r = await api.delete(url); return r.data as T
}
