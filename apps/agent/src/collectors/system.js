import os from 'os'

export function getUptime() {
  return Math.floor(os.uptime())
}

export function getHostname() {
  return os.hostname()
}
