import axios from 'axios'

export const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8080',
})

api.interceptors.request.use((config) => {
  const rawToken = localStorage.getItem('@GambleAPI:token')
  if (rawToken) {
    try {
      const token = JSON.parse(rawToken)
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    } catch {
      // ignore malformed token
    }
  }
  return config
})

export const apiSports = axios.create({
  baseURL: 'https://v3.football.api-sports.io',
})
