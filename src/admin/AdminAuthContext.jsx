import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { api } from '../api/client.js';

const AdminAuthContext = createContext(null);

// Sesión del panel de administración: login contra /api/auth/login y solo acepta rol "admin".
// Va separada de la sesión de clientes de la tienda.
export function AdminAuthProvider({ children }) {
  const [session, setSession] = useLocalStorage('aromea_admin_session', null); // { token, admin }
  const [verifiedToken, setVerifiedToken] = useState(null);

  const token = session?.token ?? null;
  const checking = Boolean(token) && verifiedToken !== token;

  // Revalida el token guardado (puede haber caducado o perdido el rol)
  useEffect(() => {
    if (!token) return;
    let cancel = false;
    api('/auth/me', { token })
      .then(({ usuario }) => {
        if (!cancel && usuario.rol !== 'admin') setSession(null);
      })
      .catch((err) => {
        if (!cancel && (err.status === 401 || err.status === 404)) setSession(null);
      })
      .finally(() => !cancel && setVerifiedToken(token));
    return () => {
      cancel = true;
    };
  }, [token, setSession]);

  const login = useCallback(
    async (email, password) => {
      const { token, usuario } = await api('/auth/login', { method: 'POST', body: { email, password } });
      if (usuario.rol !== 'admin') throw new Error('Esta cuenta no tiene permisos de administrador');
      setVerifiedToken(token); // recién emitido: no hace falta revalidarlo
      setSession({ token, admin: { id: usuario._id, nombre: usuario.nombre, email: usuario.email } });
    },
    [setSession]
  );

  const logout = useCallback(() => setSession(null), [setSession]);

  const value = useMemo(
    () => ({ admin: session?.admin ?? null, token, checking, login, logout }),
    [session, token, checking, login, logout]
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export const useAdminAuth = () => useContext(AdminAuthContext);
