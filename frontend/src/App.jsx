import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { Layout } from './components/layout/Layout.jsx';
import { ProtectedRoute, AdminRoute } from './routes/ProtectedRoute.jsx';
import { HomePage } from './pages/Home/HomePage.jsx';
import { LoginPage } from './pages/Login/LoginPage.jsx';
import { RegisterPage } from './pages/Register/RegisterPage.jsx';
import { EventDetailsPage } from './pages/EventDetails/EventDetailsPage.jsx';
import { MyBookingsPage } from './pages/MyBookings/MyBookingsPage.jsx';
import { AdminDashboardPage } from './pages/AdminDashboard/AdminDashboardPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route
                path="/events/:id"
                element={
                  <ProtectedRoute>
                    <EventDetailsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-bookings"
                element={
                  <ProtectedRoute>
                    <MyBookingsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminDashboardPage />
                  </AdminRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
