const express = require('express');
const { query } = require('../db');

const router = express.Router();

function todayISO() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

router.get('/', async (req, res, next) => {
  try {
    const buses = await query('SELECT id,bus_number,registration_no,bus_type,capacity,is_active FROM buses ORDER BY id DESC');
    res.json({ buses });
  } catch (e) {
    next(e);
  }
});

router.get('/search', async (req, res, next) => {
  try {
    const {
      sourceStopId,
      destinationStopId,
      routeCode,
      busNumber,
      date = todayISO()
    } = req.query;

    const routesWhere = [];
    const params = { date };

    if (routeCode) {
      routesWhere.push('r.route_code LIKE :routeCode');
      params.routeCode = `%${routeCode}%`;
    }

    if (busNumber) {
      routesWhere.push('b.bus_number LIKE :busNumber');
      params.busNumber = `%${busNumber}%`;
    }

    if (sourceStopId) {
      routesWhere.push('s.start_stop_id = :sourceStopId');
      params.sourceStopId = Number(sourceStopId);
    }

    if (destinationStopId) {
      routesWhere.push('s.end_stop_id = :destinationStopId');
      params.destinationStopId = Number(destinationStopId);
    }

    const whereSql = routesWhere.length ? `WHERE ${routesWhere.join(' AND ')}` : '';

    const rows = await query(
      `
      SELECT
        s.id AS schedule_id,
        s.route_id,
        s.bus_id,
        s.start_time,
        s.end_time,
        s.frequency_mins,
        r.route_code,
        r.name AS route_name,
        r.distance_km,
        r.base_fare,
        b.bus_number,
        b.bus_type,
        b.capacity,
        st1.id AS source_stop_id,
        st1.name AS source_stop_name,
        st2.id AS destination_stop_id,
        st2.name AS destination_stop_name,
        lt.lat AS live_lat,
        lt.lng AS live_lng,
        lt.occupancy_pct,
        lt.delay_mins,
        lt.eta_to_next_stop_mins
      FROM schedules s
      JOIN routes r ON r.id = s.route_id
      JOIN buses b ON b.id = s.bus_id
      JOIN stops st1 ON st1.id = s.start_stop_id
      JOIN stops st2 ON st2.id = s.end_stop_id
      LEFT JOIN live_tracking lt ON lt.bus_id = s.bus_id
      ${whereSql}
      ORDER BY r.route_code ASC, s.start_time ASC
      `,
      params
    );

    const busIds = [...new Set(rows.map((x) => x.bus_id))];
    const booked = busIds.length
      ? await query(
          `
          SELECT b.bus_id, COUNT(bs.seat_no) AS booked_seats
          FROM bookings b
          JOIN booking_seats bs ON bs.booking_id = b.id
          WHERE b.status='CONFIRMED' AND b.travel_date = :date
            AND b.bus_id IN (${busIds.map((_, i) => `:bus${i}`).join(',')})
          GROUP BY b.bus_id
          `,
          busIds.reduce((acc, id, i) => {
            acc[`bus${i}`] = id;
            acc.date = date;
            return acc;
          }, {})
        )
      : [];

    const bookedMap = new Map(booked.map((r) => [r.bus_id, Number(r.booked_seats || 0)]));

    const results = rows.map((r) => {
      const bookedSeats = bookedMap.get(r.bus_id) || 0;
      const seatsAvailable = Math.max(0, Number(r.capacity) - bookedSeats);
      const estArrivalMins = r.eta_to_next_stop_mins != null ? Number(r.eta_to_next_stop_mins) + Number(r.delay_mins || 0) : null;
      return {
        schedule_id: r.schedule_id,
        route_id: r.route_id,
        bus_id: r.bus_id,
        route_code: r.route_code,
        route_name: r.route_name,
        bus_number: r.bus_number,
        bus_type: r.bus_type,
        distance_km: r.distance_km,
        base_fare: r.base_fare,
        start_time: r.start_time,
        end_time: r.end_time,
        frequency_mins: r.frequency_mins,
        source_stop: { id: r.source_stop_id, name: r.source_stop_name },
        destination_stop: { id: r.destination_stop_id, name: r.destination_stop_name },
        seat_availability: {
          capacity: r.capacity,
          booked: bookedSeats,
          available: seatsAvailable
        },
        live: {
          lat: r.live_lat,
          lng: r.live_lng,
          occupancy_pct: r.occupancy_pct,
          delay_mins: r.delay_mins,
          estimated_arrival_mins: estArrivalMins
        }
      };
    });

    res.json({ date, results });
  } catch (e) {
    next(e);
  }
});

module.exports = router;

