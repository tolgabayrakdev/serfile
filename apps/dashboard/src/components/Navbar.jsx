import { Link } from 'react-router'
import { useAuthStore } from '../store/authStore'

export default function Navbar() {
  const logout = useAuthStore((s) => s.logout)
  return (
    <nav className="border-b border-slate-700 bg-slate-900/80 backdrop-blur sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/servers" className="text-sky-400 font-bold text-lg tracking-tight">
          serfile
        </Link>
        <button
          onClick={logout}
          className="text-sm text-slate-400 hover:text-slate-200 transition-colors"
        >
          Sign out
        </button>
      </div>
    </nav>
  )
}
