export default function MetricCard({ label, value, unit = '%', color = 'text-sky-400' }) {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
      <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-3xl font-bold ${color}`}>
        {value != null ? `${value}` : '—'}
        <span className="text-lg text-slate-500 ml-1">{unit}</span>
      </p>
    </div>
  )
}
