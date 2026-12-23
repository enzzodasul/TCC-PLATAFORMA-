import axios from 'axios'

export const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8080',
})

export const apiSports = axios.create({
  baseURL: 'https://v3.football.api-sports.io',
})
