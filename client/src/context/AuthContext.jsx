import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import * as api from '../services/api.js'

const TOKEN_KEY = 'ha_token'

export const AuthContext = createContext(null)

const readToken = () => { try { return localStorage.getItem(TOKEN_KEY) } catch { return null } }
const writeToken = (t) => { try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY) } catch { /* storage blocked */ } }

/**
 * Holds the signed-in user. The JWT lives in localStorage (simple, survives reloads);
 * on load it is verified with GET /api/auth/me and dropped if the server rejects it.
 */
export function AuthProvider({ children }) {
  const [token, setToken] = useState(readToken)
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(!readToken())
  const [signedOut, setSignedOut] = useState(false) // true after an intentional log out

  useEffect(() => {
    if (!token) return undefined
    let active = true
    api.getMe(token)
      .then(({ user: u }) => active && setUser(u))
      .catch((err) => {
        // Only a rejected token logs you out; a network blip keeps the stored session.
        if (active && err.status === 401) { writeToken(null); setToken(null); setUser(null) }
      })
      .finally(() => active && setReady(true))
    return () => { active = false }
  }, [token])

  const startSession = useCallback(({ token: t, user: u }) => {
    writeToken(t)
    setToken(t)
    setUser(u)
    setReady(true)
    setSignedOut(false)
    return u
  }, [])

  const value = useMemo(() => ({
    user,
    ready,
    signedOut,
    isAuthenticated: Boolean(user),
    login: async (credentials) => startSession(await api.login(credentials)),
    /** Creates the account only. The API also returns a token, which is deliberately discarded: users log in afterwards. */
    signup: async (details) => (await api.signup(details)).user,
    /** Used after a password reset, which returns a fresh session. */
    adoptSession: startSession,
    logout: () => { writeToken(null); setToken(null); setUser(null); setSignedOut(true) },
  }), [user, ready, signedOut, startSession])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
