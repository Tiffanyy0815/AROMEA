import { Routes, Route, Navigate } from 'react-router-dom';
import StorePage from './pages/store/StorePage.jsx';
import AdminPage from './pages/admin/AdminPage.jsx';
import { AdminAuthProvider } from './admin/AdminAuthContext.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<StorePage />} />
      <Route
        path="/admin/*"
        element={
          <AdminAuthProvider>
            <AdminPage />
          </AdminAuthProvider>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
