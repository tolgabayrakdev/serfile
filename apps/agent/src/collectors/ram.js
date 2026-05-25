import os from 'os'

export function getRamUsage() {
  const total = os.totalmem()
  const free = os.freemem()
  return parseFloat(((1 - free / total) * 100).toFixed(2))
}
