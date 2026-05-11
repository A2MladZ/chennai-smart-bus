const express = require('express');
const { query } = require('../db');

const router = express.Router();

router.get('/live', async (req, res, next) => {
  try {
    const rows = await query(
      `
      SELECT
        lt.bus_id,
        lt.route_id,
        lt.schedule_id,
        lt.lat,
        lt.lng,
        lt.heading_deg,
        lt.speed_kmph,
        lt.occupancy_pct,
        lt.delay_mins,
        lt.eta_to_next_stop_mins,
        lt.updated_at,
        b.bus_number,
        b.bus_type,
        b.capacity,
        r.route_code,
        r.name AS route_name,
        r.path_geojson,
        cs.name AS current_stop_name,
        ns.name AS next_stop_name
      FROM live_tracking lt
      JOIN buses b ON b.id = lt.bus_id
      JOIN routes r ON r.id = lt.route_id
      LEFT JOIN stops cs ON cs.id = lt.current_stop_id
      LEFT JOIN stops ns ON ns.id = lt.next_stop_id
      ORDER BY r.route_code ASC
      `
    );

    const updates = rows.map((r) => ({
      bus_id: r.bus_id,
      route_id: r.route_id,
      schedule_id: r.schedule_id,
      bus: { number: r.bus_number, type: r.bus_type, capacity: r.capacity },
      route: { code: r.route_code, name: r.route_name },
      pos: { lat: Number(r.lat), lng: Number(r.lng), heading_deg: Number(r.heading_deg || 0) },
      stats: {
        speed_kmph: Number(r.speed_kmph),
        occupancy_pct: Number(r.occupancy_pct),
        delay_mins: Number(r.delay_mins),
        eta_to_next_stop_mins: r.eta_to_next_stop_mins == null ? null : Number(r.eta_to_next_stop_mins)
      },
      stop: { current: r.current_stop_name || null, next: r.next_stop_name || null },
      updated_at: r.updated_at
    }));

    res.json({ updates });
  } catch (e) {
    next(e);
  }
});

router.get('/route/:routeId/path', async (req, res, next) => {
  try {
    const routeId = Number(req.params.routeId);
    const rows = await query('SELECT id,route_code,name,path_geojson FROM routes WHERE id=:id', { id: routeId });
    if (!rows.length) return res.status(404).json({ message: 'Route not found' });
    const route = rows[0];
    const geo = typeof route.path_geojson === 'string' ? JSON.parse(route.path_geojson) : route.path_geojson;
    res.json({ route: { id: route.id, route_code: route.route_code, name: route.name }, path_geojson: geo });
  } catch (e) {
    next(e);
  }
});

module.exports = router;

