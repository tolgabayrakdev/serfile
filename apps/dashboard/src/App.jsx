import { createBrowserRouter, RouterProvider, Navigate } from 'react-router'
import LoginPage from './pages/LoginPage'
import ServersPage from './pages/ServersPage'
import ServerDetailPage from './pages/ServerDetailPage'
import ProtectedRoute from './components/ProtectedRoute'

const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/servers',
    element: (
      <ProtectedRoute>
        <ServersPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/servers/:id',
    element: (
      <ProtectedRoute>
        <ServerDetailPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '*',
    element: <Navigate to="/servers" replace />,
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
