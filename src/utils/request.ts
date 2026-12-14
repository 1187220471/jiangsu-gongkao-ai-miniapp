import Taro from '@tarojs/taro'

const API_BASE = 'https://www.mianshidati.xyz'

/** 默认超时：微信默认 60 秒，业务上等不了那么久，超时也让错误早知道、可诊断 */
const DEFAULT_TIMEOUT = 20000

interface RequestOptions {
  url: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  data?: any
  auth?: boolean
  timeout?: number
}

export async function request<T = any>(options: RequestOptions): Promise<T> {
  const token = Taro.getStorageSync('token')
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }

  if (options.auth !== false && token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const timeout = options.timeout ?? DEFAULT_TIMEOUT

  let res: any
  try {
    res = await Taro.request({
      url: options.url.startsWith('http') ? options.url : `${API_BASE}${options.url}`,
      method: options.method || 'GET',
      header: headers,
      data: options.data,
      timeout,
    })
  } catch (err: any) {
    const raw = String(err?.errMsg || err?.message || '')
    console.error('[request] 失败:', options.url, err)
    if (raw.indexOf('timeout') >= 0) {
      throw new Error(`请求超时（${timeout / 1000} 秒），请检查网络后重试`)
    }
    throw new Error(raw ? `网络请求失败：${raw}` : '网络请求失败，请检查网络后重试')
  }

  if (res.statusCode >= 400 || res.data.error) {
    throw new Error(res.data.error || `请求失败: ${res.statusCode}`)
  }

  return res.data as T
}
