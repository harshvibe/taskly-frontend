import { request } from './client'

// POST /api/auth/login -> { accessToken, tokenType, expiresInSeconds }
export function login({ username, password }) {
  return request('/api/auth/login', { method: 'POST', body: { username, password }, auth: false })
}

// POST /api/auth/register -> { id, username, email }
export function register({ username, email, password }) {
  return request('/api/auth/register', { method: 'POST', body: { username, email, password }, auth: false })
}
