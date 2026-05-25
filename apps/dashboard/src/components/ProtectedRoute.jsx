import { Navigate } from 'react-router'
import { useAuthStore } from '../store/authStore'

export default function ProtectedRoute({ children }) {
  const token = useAuthStore((s) => s.token)
  return token ? children : <Navigate to="/login" replace />
}
