const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { getPool, query } = require('../db');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

function asISODate(d) {
  if (!d) return null;
  const s = String(d);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null;
}

router.get('/my', authRequired, async (req, res, next) => {
  try {
    const userId = Number(req.user.id);
    const rows = await query(
      `
      SELECT
        b.id, b.travel_date, b.seats_count, b.fare_total, b.status, b.ticket_code, b.created_at, b.cancelled_at,
        r.route_code, r.name AS route_name,
        bus.bus_number,
        ss.name AS source_stop_name,
        ds.name AS destination_stop_name
      FROM bookings b
      JOIN routes r ON r.id = b.route_id
      JOIN buses bus ON bus.id = b.bus_id
      JOIN stops ss ON ss.id = b.source_stop_id
      JOIN stops ds ON ds.id = b.destination_stop_id
      WHERE b.user_id = :userId
      ORDER BY b.created_at DESC
      `,
      { userId }
    );
    res.json({ bookings: rows });
  } catch (e) {
    next(e);
  }
});

router.get('/:id', authRequired, async (req, res, next) => {
  try {
    const userId = Number(req.user.id);
    const id = Number(req.params.id);
    const rows = await query(
      `
      SELECT
        b.*,
        r.route_code, r.name AS route_name, r.distance_km,
        bus.bus_number, bus.bus_type, bus.capacity,
        ss.name AS source_stop_name, ds.name AS destination_stop_name
      FROM bookings b
      JOIN routes r ON r.id = b.route_id
      JOIN buses bus ON bus.id = b.bus_id
      JOIN stops ss ON ss.id = b.source_stop_id
      JOIN stops ds ON ds.id = b.destination_stop_id
      WHERE b.id=:id AND b.user_id=:userId
      `,
      { id, userId }
    );
    if (!rows.length) return res.status(404).json({ message: 'Booking not found' });
    const booking = rows[0];
    const seats = await query('SELECT seat_no FROM booking_seats WHERE booking_id=:id ORDER BY seat_no ASC', { id });
    res.json({ booking, seats: seats.map((s) => s.seat_no) });
  } catch (e) {
    next(e);
  }
});

router.post('/', authRequired, async (req, res, next) => {
  const conn = await getPool().getConnection();
  try {
    const userId = Number(req.user.id);
    const { route_id, bus_id, schedule_id, travel_date, source_stop_id, destination_stop_id, seats } = req.body || {};

    const dateISO = asISODate(travel_date);
    if (!route_id || !bus_id || !dateISO || !source_stop_id || !destination_stop_id) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    const seatList = Array.isArray(seats) ? seats.map((x) => String(x)) : [];
    if (!seatList.length) return res.status(400).json({ message: 'Select at least one seat' });
    if (seatList.length > 6) return res.status(400).json({ message: 'Up to 6 seats per booking (demo limit)' });

    await conn.beginTransaction();

    const busRows = await conn.execute('SELECT capacity FROM buses WHERE id=? LIMIT 1', [bus_id]);
    const busCap = busRows[0][0]?.capacity;
    if (!busCap) {
      await conn.rollback();
      return res.status(404).json({ message: 'Bus not found' });
    }

    // Prevent double-booking of same seat for this bus/date
    const placeholders = seatList.map(() => '?').join(',');
    const [conflicts] = await conn.execute(
      `
      SELECT bs.seat_no
      FROM bookings b
      JOIN booking_seats bs ON bs.booking_id = b.id
      WHERE b.bus_id=? AND b.travel_date=? AND b.status='CONFIRMED'
        AND bs.seat_no IN (${placeholders})
      `,
      [bus_id, dateISO, ...seatList]
    );
    if (conflicts.length) {
      await conn.rollback();
      return res.status(409).json({ message: `Seat(s) already booked: ${conflicts.map((c) => c.seat_no).join(', ')}` });
    }

    const routeRows = await conn.execute('SELECT base_fare FROM routes WHERE id=? LIMIT 1', [route_id]);
    const fareBase = Number(routeRows[0][0]?.base_fare || 0);
    const fare_total = Number((fareBase * seatList.length).toFixed(2));

    const ticket_code = `CSB-${uuidv4().split('-')[0].toUpperCase()}`;
    const [ins] = await conn.execute(
      `
      INSERT INTO bookings
        (user_id, route_id, bus_id, schedule_id, travel_date, source_stop_id, destination_stop_id,
         seats_count, fare_total, status, ticket_code)
      VALUES
        (?,?,?,?,?,?,?,?,?,'CONFIRMED',?)
      `,
      [
        userId,
        route_id,
        bus_id,
        schedule_id || null,
        dateISO,
        source_stop_id,
        destination_stop_id,
        seatList.length,
        fare_total,
        ticket_code
      ]
    );
    const bookingId = ins.insertId;

    for (const seatNo of seatList) {
      await conn.execute('INSERT INTO booking_seats (booking_id, seat_no) VALUES (?,?)', [bookingId, seatNo]);
    }

    await conn.execute(
      'INSERT INTO payments (booking_id, provider, amount, currency, status, provider_ref) VALUES (?,?,?,?,?,?)',
      [bookingId, 'DEMO', fare_total, 'INR', 'PAID', `DEMO-${uuidv4().split('-')[0]}`]
    );

    await conn.commit();
    res.json({ booking_id: bookingId, ticket_code });
  } catch (e) {
    try {
      await conn.rollback();
    } catch {}
    next(e);
  } finally {
    conn.release();
  }
});

router.post('/:id/cancel', authRequired, async (req, res, next) => {
  try {
    const userId = Number(req.user.id);
    const id = Number(req.params.id);
    const rows = await query('SELECT id,status FROM bookings WHERE id=:id AND user_id=:userId', { id, userId });
    if (!rows.length) return res.status(404).json({ message: 'Booking not found' });
    if (rows[0].status === 'CANCELLED') return res.json({ ok: true });

    await query(
      "UPDATE bookings SET status='CANCELLED', cancelled_at=NOW() WHERE id=:id AND user_id=:userId",
      { id, userId }
    );
    await query("UPDATE payments SET status='REFUNDED' WHERE booking_id=:id", { id });
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

module.exports = router;

