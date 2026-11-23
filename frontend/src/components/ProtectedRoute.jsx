import { Navigate, useLocation } from 'react-router-dom'
import { useAdminAuth } from '../context/AdminAuthContext.jsx'

export default function ProtectedRoute({ children }) {
  const { user, checking } = useAdminAuth()
  const location = useLocation()

  if (checking) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#FFF4EE] text-sm text-[#6D6877]">
        Verificando sesión…
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children
}
