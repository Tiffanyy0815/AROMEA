import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { api } from '../api/client.js';

const AuthContext = createContext(null);

// Sesión de clientes de la tienda. La contraseña solo viaja al backend (bcrypt);
// en el navegador se guarda el JWT y los datos públicos del usuario.
export function AuthProvider({ children }) {
  const [session, setSession] = useLocalStorage('aromea_session', null); // { token, user }
  const [isOpen, setIsOpen] = useState(false);

  const token = session?.token ?? null;
  const user = session?.user ?? null;

  // Al cargar, comprueba que el token siga siendo válido
  useEffect(() => {
    if (!token) return;
    api('/auth/me', { token }).catch((err) => {
      if (err.status === 401 || err.status === 404) setSession(null);
    });
  }, [token, setSession]);

  const saveSession = useCallback(
    ({ token, usuario }) =>
      setSession({ token, user: { id: usuario._id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol } }),
    [setSession]
  );

  const login = useCallback(
    async ({ email, password }) => saveSession(await api('/auth/login', { method: 'POST', body: { email, password } })),
    [saveSession]
  );

  const register = useCallback(
    async ({ nombre, email, password }) =>
      saveSession(await api('/auth/register', { method: 'POST', body: { nombre, email, password } })),
    [saveSession]
  );

  const openAuth = useCallback(() => setIsOpen(true), []);
  const closeAuth = useCallback(() => setIsOpen(false), []);
  const logout = useCallback(() => setSession(null), [setSession]);

  const value = useMemo(
    () => ({ user, token, isOpen, openAuth, closeAuth, login, register, logout }),
    [user, token, isOpen, openAuth, closeAuth, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
