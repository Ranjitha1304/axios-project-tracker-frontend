// src/api/axios.js
import axios from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/'

const instance = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
})

// attach token
instance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    // attach metadata for retries
    config.metadata = { retryCount: 0 }
    return config
  },
  (error) => Promise.reject(error)
)

// response interceptor handles errors
instance.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config
    // Network error retry logic — simple example: retry up to 2 times
    if (!original) return Promise.reject(error)
    const shouldRetry = !error.response && original.metadata.retryCount < 2
    if (shouldRetry) {
      original.metadata.retryCount += 1
      await new Promise(r => setTimeout(r, 500 * original.metadata.retryCount))
      return instance(original)
    }
    return Promise.reject(error)
  }
)

// helper to create cancel token
export function createCancelTokenSource() {
  return axios.CancelToken.source()
}

export default instance
