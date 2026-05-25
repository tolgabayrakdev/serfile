import si from 'systeminformation'

export async function getDiskUsage() {
  const drives = await si.fsSize()
  const root = drives.find((d) => d.mount === '/') || drives[0]
  if (!root || root.size === 0) return 0
  return parseFloat(((root.used / root.size) * 100).toFixed(2))
}
