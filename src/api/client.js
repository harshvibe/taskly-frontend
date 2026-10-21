// One place that talks HTTP: adds the JWT, turns failures into ApiError, and signals expired sessions.

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

export const TOKEN_KEY = 'taskly.token'
export const UNAUTHORIZED_EVENT = 'taskly:unauthorized'

export const tokenStore = {
  get() {
    try {
      return localStorage.getItem(TOKEN_KEY)
    } catch {
      return null
    }
  },
  set(token) {
    try {
      localStorage.setItem(TOKEN_KEY, token)
    } catch {
      /* storage unavailable: the session just won't survive a reload */
    }
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY)
    } catch {
      /* ignore */
    }
  },
}

export class ApiError extends Error {
  constructor(status, message, fieldErrors = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

function messageFor(status, detail) {
  if (detail) return detail
  if (status === 401) return 'Your session has expired. Sign in again to continue.'
  if (status === 403) return "You don't have access to this."
  if (status === 404) return "We couldn't find that."
  if (status === 502 || status === 503 || status === 504) {
    return "Can't reach the server. Check that the backend is running, then try again."
  }
  if (status >= 500) return 'The server ran into a problem. Try again in a moment.'
  return `The request failed (${status}).`
}

export async function request(path, { method = 'GET', body, auth = true, signal } = {}) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = auth ? tokenStore.get() : null
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError(0, "Can't reach the server. Check your connection and that the backend is running.")
  }

  if (response.status === 204) return null

  let data = null
  const text = await response.text()
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      /* not JSON (for example a proxy error page) */
    }
  }

  if (!response.ok) {
    if (response.status === 401 && auth) {
      // the token is missing, invalid or expired: drop it and let the app go back to sign in
      tokenStore.clear()
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
    }
    throw new ApiError(response.status, messageFor(response.status, data?.detail), data?.errors || {})
  }
  return data
}
