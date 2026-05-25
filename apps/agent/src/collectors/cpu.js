import si from 'systeminformation'

export async function getCpuUsage() {
  const data = await si.currentLoad()
  return parseFloat(data.currentLoad.toFixed(2))
}
