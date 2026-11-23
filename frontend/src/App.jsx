import { Routes, Route, Navigate } from 'react-router-dom';
import StorePage from './pages/store/StorePage.jsx';
import Login from './pages/Login.jsx';
import AdminApp from './admin/AdminApp.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<StorePage />} />
      {/* Login del panel de administración */}
      <Route path="/login" element={<Login />} />
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute>
            <AdminApp />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
