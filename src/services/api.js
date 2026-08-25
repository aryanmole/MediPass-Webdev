import axios from 'axios'

const rawApiUrl = import.meta.env.VITE_API_URL || ''
const apiBaseUrl = rawApiUrl
  ? `${rawApiUrl.replace(/\/+$/, '')}/api`
  : '/api'

const api = axios.create({
  baseURL: apiBaseUrl,
  timeout: 15000,
})

api.interceptors.request.use(
  (config) => {
    const auth = localStorage.getItem('medipass-auth')

    if (auth) {
      const { token } = JSON.parse(auth)
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    }

    return config
  },
  (error) => Promise.reject(error)
)

export default api
