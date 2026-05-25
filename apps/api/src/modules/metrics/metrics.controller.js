import * as metricsService from './metrics.service.js'

export async function getRecent(req, res, next) {
  try {
    const { serverId } = req.params
    const limit = parseInt(req.query.limit) || 100
    const since = req.query.since

    const metrics = since
      ? await metricsService.getMetricsSince(serverId, since)
      : await metricsService.getRecentMetrics(serverId, limit)

    res.json(metrics)
  } catch (err) {
    next(err)
  }
}

export async function getLatest(req, res, next) {
  try {
    const metric = await metricsService.getLatestMetric(req.params.serverId)
    res.json(metric || null)
  } catch (err) {
    next(err)
  }
}
