import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api, ApiError } from '../api/client.js'

const AdminAuthContext = createContext(null)
const STORAGE_KEY = 'aromea_admin_session'

// Sesión del panel de administración: login contra /api/auth/login y solo acepta rol "admin".
// Va separada de la sesión de clientes de la tienda.
// La sesión guardada es { token, user: { id, name, email } }.

function readSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? sessionStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function clearStored() {
  try {
    localStorage.removeItem(STORAGE_KEY)
    sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    /* almacenamiento no disponible */
  }
}

export function AdminAuthProvider({ children }) {
  const [session, setSession] = useState(readSession)
  const [verifiedToken, setVerifiedToken] = useState(null)

  const token = session?.token ?? null
  // Mientras se revalida un token guardado no se muestra el panel ni se manda al login
  const checking = Boolean(token) && verifiedToken !== token

  const logout = useCallback(() => {
    clearStored()
    setSession(null)
  }, [])

  // Revalida el token guardado (puede haber caducado o perdido el rol de admin)
  useEffect(() => {
    if (!token) return
    let cancel = false
    api('/auth/me', { token })
      .then(({ usuario }) => {
        if (!cancel && usuario.rol !== 'admin') logout()
      })
      .catch((err) => {
        if (!cancel && (err.status === 401 || err.status === 404)) logout()
      })
      .finally(() => !cancel && setVerifiedToken(token))
    return () => {
      cancel = true
    }
  }, [token, logout])

  const login = useCallback(async (email, password, remember = false) => {
    const { token, usuario } = await api('/auth/login', {
      method: 'POST',
      body: { email: email.trim().toLowerCase(), password },
    })
    if (usuario.rol !== 'admin') {
      throw new ApiError(403, 'Esta cuenta no tiene permisos de administrador.')
    }

    const next = { token, user: { id: usuario._id, name: usuario.nombre, email: usuario.email } }
    // "Mantener sesión iniciada" guarda la sesión entre cierres del navegador
    clearStored()
    try {
      ;(remember ? localStorage : sessionStorage).setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      /* almacenamiento no disponible: la sesión dura lo que la pestaña */
    }
    setVerifiedToken(token) // recién emitido: no hace falta revalidarlo
    setSession(next)
  }, [])

  const value = useMemo(
    () => ({ user: session?.user ?? null, token, checking, login, logout }),
    [session, token, checking, login, logout]
  )

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext)
  if (!ctx) throw new Error('useAdminAuth debe usarse dentro de <AdminAuthProvider>')
  return ctx
}
