import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from '@/hooks/useAuth'
import { Toaster } from '@/components/ui/toaster'
import ProtectedRoute from '@/components/ProtectedRoute'
import Login from '@/pages/Login'
import Dashboard from '@/pages/Dashboard'
import PRDGenerator from '@/pages/PRDGenerator'

function App() {
  return (
    <AuthProvider>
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
          path="/prd/new"
          element={
            <ProtectedRoute>
              <PRDGenerator />
            </ProtectedRoute>
          }
        />
        <Route
          path="/prd/:id"
          element={
            <ProtectedRoute>
              <PRDGenerator />
            </ProtectedRoute>
          }
        />
        <Route
          path="/prd/:id/edit"
          element={
            <ProtectedRoute>
              <PRDGenerator />
            </ProtectedRoute>
          }
        />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      <Toaster />
    </AuthProvider>
  )
}

export default App
