import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router'
import { api } from '../api/client'
import { useWebSocket } from '../hooks/useWebSocket'
import Layout from '../components/Layout'
import StatusBadge from '../components/StatusBadge'

export default function ServersPage() {
  const [servers, setServers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ name: '', hostname: '' })
  const [createdKey, setCreatedKey] = useState(null)

  useEffect(() => {
    api.get('/api/servers').then(setServers).finally(() => setLoading(false))
  }, [])

  const handleMessage = useCallback((msg) => {
    if (msg.type === 'status') {
      setServers((prev) =>
        prev.map((s) => (s.id === msg.serverId ? { ...s, status: msg.status } : s))
      )
    }
  }, [])

  useWebSocket({ onMessage: handleMessage })

  async function handleCreate(e) {
    e.preventDefault()
    try {
      const server = await api.post('/api/servers', form)
      setServers((prev) => [server, ...prev])
      setCreatedKey(server.api_key)
      setForm({ name: '', hostname: '' })
    } catch (err) {
      alert(err.message)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this server?')) return
    await api.del(`/api/servers/${id}`)
    setServers((prev) => prev.filter((s) => s.id !== id))
  }

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-white">Servers</h2>
        <button
          onClick={() => setShowCreate((v) => !v)}
          className="bg-sky-500 hover:bg-sky-400 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          + Add Server
        </button>
      </div>

      {showCreate && (
        <form onSubmit={handleCreate} className="bg-slate-800 border border-slate-700 rounded-xl p-4 mb-6 flex flex-wrap gap-3 items-end">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              required
              placeholder="web-01"
              className="bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-sky-500"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Hostname / IP</label>
            <input
              value={form.hostname}
              onChange={(e) => setForm((f) => ({ ...f, hostname: e.target.value }))}
              required
              placeholder="192.168.1.10"
              className="bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-sky-500"
            />
          </div>
          <button type="submit" className="bg-sky-500 hover:bg-sky-400 text-white text-sm px-4 py-2 rounded-lg transition-colors">
            Create
          </button>
        </form>
      )}

      {createdKey && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 mb-6">
          <p className="text-emerald-400 text-sm font-medium mb-1">Server created! Save this API key:</p>
          <code className="text-xs text-emerald-300 bg-slate-900 px-2 py-1 rounded block break-all">{createdKey}</code>
          <p className="text-slate-500 text-xs mt-2">
            Install agent: <code className="text-slate-400">curl -sSL http://yourapi/install.sh | API_KEY={createdKey} API_URL=http://yourapi bash</code>
          </p>
          <button onClick={() => setCreatedKey(null)} className="text-slate-500 text-xs mt-2 hover:text-slate-300">Dismiss</button>
        </div>
      )}

      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : servers.length === 0 ? (
        <p className="text-slate-500">No servers yet. Add one above.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {servers.map((server) => (
            <div key={server.id} className="bg-slate-800 border border-slate-700 rounded-xl p-4 hover:border-slate-600 transition-colors">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <Link to={`/servers/${server.id}`} className="text-white font-medium hover:text-sky-400 transition-colors">
                    {server.name}
                  </Link>
                  <p className="text-slate-500 text-xs mt-0.5">{server.hostname}</p>
                </div>
                <StatusBadge status={server.status} />
              </div>
              <div className="flex items-center justify-between">
                <Link to={`/servers/${server.id}`} className="text-sky-400 text-xs hover:underline">
                  View details →
                </Link>
                <button onClick={() => handleDelete(server.id)} className="text-slate-600 hover:text-red-400 text-xs transition-colors">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  )
}
