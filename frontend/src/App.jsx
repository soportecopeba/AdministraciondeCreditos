import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { RegisterPayment } from './pages/RegisterPayment';
import { CaptureLocation } from './pages/CaptureLocation';
import { Manuals } from './pages/Manuals';
import { History } from './pages/History';
import { Documentos } from "./pages/Documentos";

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/register-payment"
            element={
              <ProtectedRoute>
                <RegisterPayment />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/capture-location"
            element={
              <ProtectedRoute>
                <CaptureLocation />
              </ProtectedRoute>
            }
          />

          <Route
            path="/manuals"
            element={
              <ProtectedRoute>
                <Manuals />
              </ProtectedRoute>
            }
          />

          <Route
            path="/history"
            element={
              <ProtectedRoute>
                <History />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/documentos"
            element={
              <ProtectedRoute>
                <Documentos />
              </ProtectedRoute>
            }
          />

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
