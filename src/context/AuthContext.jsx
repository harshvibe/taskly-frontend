import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import * as authApi from '../api/auth'
import { UNAUTHORIZED_EVENT, tokenStore } from '../api/client'
import { isExpired, readClaims } from '../lib/jwt'

const AuthContext = createContext(null)

function initialToken() {
  const token = tokenStore.get()
  if (token && !isExpired(readClaims(token))) return token
  tokenStore.clear()
  return null
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(initialToken)
  const claims = useMemo(() => readClaims(token), [token])

  const logout = useCallback(() => {
    tokenStore.clear()
    setToken(null)
  }, [])

  // The API client fires this when the server answers 401 (token invalid or expired).
  useEffect(() => {
    window.addEventListener(UNAUTHORIZED_EVENT, logout)
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, logout)
  }, [logout])

  // Sign out automatically at the moment the token expires.
  useEffect(() => {
    if (!claims?.expiresAt) return undefined
    const wait = Math.min(claims.expiresAt - Date.now(), 2 ** 31 - 1)
    const timer = window.setTimeout(logout, Math.max(wait, 0))
    return () => window.clearTimeout(timer)
  }, [claims, logout])

  const login = useCallback(async (credentials) => {
    const result = await authApi.login(credentials)
    tokenStore.set(result.accessToken)
    setToken(result.accessToken)
  }, [])

  const register = useCallback(
    async (details) => {
      await authApi.register(details)
      await login({ username: details.username, password: details.password })
    },
    [login],
  )

  const value = useMemo(
    () => ({
      isAuthenticated: Boolean(token),
      user: claims ? { id: claims.userId, username: claims.username, expiresAt: claims.expiresAt } : null,
      login,
      register,
      logout,
    }),
    [token, claims, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
