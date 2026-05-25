import { useState, useEffect, useCallback } from 'react'
import { useParams, Link } from 'react-router'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { api } from '../api/client'
import { useWebSocket } from '../hooks/useWebSocket'
import Layout from '../components/Layout'
import StatusBadge from '../components/StatusBadge'
import MetricCard from '../components/MetricCard'

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

function formatUptime(seconds) {
  if (!seconds) return '—'
  const d = Math.floor(seconds / 86400)
  const h = Math.floor((seconds % 86400) / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  return [d && `${d}d`, h && `${h}h`, `${m}m`].filter(Boolean).join(' ')
}

const CHART_COLOR = { cpu: '#38bdf8', ram: '#a78bfa', disk: '#34d399' }

function MetricChart({ data, dataKey, color, label }) {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
      <p className="text-slate-400 text-xs uppercase tracking-wider mb-3">{label}</p>
      <ResponsiveContainer width="100%" height={140}>
        <AreaChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id={`grad-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis dataKey="time" tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} />
          <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} />
          <Tooltip
            contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
            labelStyle={{ color: '#94a3b8', fontSize: 11 }}
            itemStyle={{ color }}
            formatter={(v) => [`${v}%`, label]}
          />
          <Area type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2} fill={`url(#grad-${dataKey})`} dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export default function ServerDetailPage() {
  const { id } = useParams()
  const [server, setServer] = useState(null)
  const [metrics, setMetrics] = useState([])
  const [latest, setLatest] = useState(null)

  useEffect(() => {
    api.get(`/api/servers/${id}`).then(setServer)
    api.get(`/api/metrics/${id}?limit=100`).then((data) => {
      const points = [...data].reverse().map((m) => ({
        time: formatTime(m.recorded_at),
        cpu: parseFloat(m.cpu_usage),
        ram: parseFloat(m.ram_usage),
        disk: parseFloat(m.disk_usage),
        uptime: m.uptime,
      }))
      setMetrics(points)
      if (points.length) setLatest(points[points.length - 1])
    })
  }, [id])

  const handleMessage = useCallback(
    (msg) => {
      if (msg.type === 'auth_ok') return

      if (msg.type === 'status' && msg.serverId === parseInt(id)) {
        setServer((s) => s && { ...s, status: msg.status })
      }

      if ((msg.type === 'metric' || msg.type === 'init') && msg.serverId === parseInt(id)) {
        const d = msg.data
        const point = {
          time: formatTime(d.recorded_at || Date.now()),
          cpu: parseFloat(d.cpu_usage),
          ram: parseFloat(d.ram_usage),
          disk: parseFloat(d.disk_usage),
          uptime: d.uptime,
        }
        setMetrics((prev) => [...prev, point].slice(-100))
        setLatest(point)
      }
    },
    [id]
  )

  useWebSocket({ onMessage: handleMessage, serverId: parseInt(id) })

  if (!server) return <Layout><p className="text-slate-500">Loading...</p></Layout>

  return (
    <Layout>
      <div className="mb-6">
        <Link to="/servers" className="text-slate-500 text-sm hover:text-slate-300 transition-colors">
          ← Servers
        </Link>
        <div className="flex items-center gap-3 mt-2">
          <h2 className="text-2xl font-semibold text-white">{server.name}</h2>
          <StatusBadge status={server.status} />
        </div>
        <p className="text-slate-500 text-sm mt-1">{server.hostname}</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <MetricCard label="CPU" value={latest?.cpu} color="text-sky-400" />
        <MetricCard label="RAM" value={latest?.ram} color="text-violet-400" />
        <MetricCard label="Disk" value={latest?.disk} color="text-emerald-400" />
        <MetricCard label="Uptime" value={formatUptime(latest?.uptime)} unit="" color="text-amber-400" />
      </div>

      <div className="grid gap-4">
        <MetricChart data={metrics} dataKey="cpu" color={CHART_COLOR.cpu} label="CPU Usage %" />
        <MetricChart data={metrics} dataKey="ram" color={CHART_COLOR.ram} label="RAM Usage %" />
        <MetricChart data={metrics} dataKey="disk" color={CHART_COLOR.disk} label="Disk Usage %" />
      </div>
    </Layout>
  )
}
