const express = require('express');
const { query } = require('../db');

const router = express.Router();

router.get('/stops', async (req, res, next) => {
  try {
    const stops = await query('SELECT id,name,area,lat,lng FROM stops ORDER BY name ASC');
    res.json({ stops });
  } catch (e) {
    next(e);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const routes = await query(
      'SELECT id,route_code,name,description,distance_km,base_fare FROM routes ORDER BY route_code ASC'
    );
    res.json({ routes });
  } catch (e) {
    next(e);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const rows = await query('SELECT * FROM routes WHERE id=:id', { id });
    if (!rows.length) return res.status(404).json({ message: 'Route not found' });

    const route = rows[0];
    const stops = await query(
      `
      SELECT rs.stop_order, rs.approx_minutes_from_start,
             s.id, s.name, s.area, s.lat, s.lng
      FROM route_stops rs
      JOIN stops s ON s.id = rs.stop_id
      WHERE rs.route_id=:route_id
      ORDER BY rs.stop_order ASC
      `,
      { route_id: id }
    );

    const geo = typeof route.path_geojson === 'string' ? JSON.parse(route.path_geojson) : route.path_geojson;
    res.json({
      route: {
        id: route.id,
        route_code: route.route_code,
        name: route.name,
        description: route.description,
        distance_km: route.distance_km,
        base_fare: route.base_fare,
        path_geojson: geo
      },
      stops
    });
  } catch (e) {
    next(e);
  }
});

module.exports = router;

