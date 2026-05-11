const express = require('express');
const { query } = require('../db');
const { authRequired, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.use(authRequired, adminOnly);

router.get('/overview', async (req, res, next) => {
  try {
    const [users] = await Promise.all([
      query('SELECT COUNT(*) AS c FROM users'),
    ]);
    const bookings = await query('SELECT COUNT(*) AS c FROM bookings');
    const revenue = await query("SELECT COALESCE(SUM(amount),0) AS total FROM payments WHERE status='PAID'");
    const active = await query(
      `
      SELECT COUNT(*) AS c
      FROM live_tracking lt
      JOIN buses b ON b.id=lt.bus_id
      WHERE b.is_active=1
      `
    );
    const recentBookings = await query(
      `
      SELECT b.id, b.ticket_code, b.fare_total, b.status, b.created_at,
             u.name AS user_name, r.route_code, bus.bus_number
      FROM bookings b
      JOIN users u ON u.id=b.user_id
      JOIN routes r ON r.id=b.route_id
      JOIN buses bus ON bus.id=b.bus_id
      ORDER BY b.created_at DESC
      LIMIT 8
      `
    );
    const revenueByDay = await query(
      `
      SELECT DATE(created_at) AS day, COALESCE(SUM(amount),0) AS amount
      FROM payments
      WHERE created_at >= (NOW() - INTERVAL 14 DAY) AND status='PAID'
      GROUP BY DATE(created_at)
      ORDER BY day ASC
      `
    );
    res.json({
      metrics: {
        users: Number(users[0].c),
        bookings: Number(bookings[0].c),
        revenue: Number(revenue[0].total),
        activeBuses: Number(active[0].c)
      },
      recentBookings,
      revenueByDay
    });
  } catch (e) {
    next(e);
  }
});

router.get('/users', async (req, res, next) => {
  try {
    const rows = await query('SELECT id,name,email,phone,role,created_at FROM users ORDER BY created_at DESC LIMIT 200');
    res.json({ users: rows });
  } catch (e) {
    next(e);
  }
});

router.get('/bookings', async (req, res, next) => {
  try {
    const rows = await query(
      `
      SELECT b.id, b.travel_date, b.seats_count, b.fare_total, b.status, b.ticket_code, b.created_at,
             u.name AS user_name, u.email AS user_email,
             r.route_code, r.name AS route_name,
             bus.bus_number
      FROM bookings b
      JOIN users u ON u.id=b.user_id
      JOIN routes r ON r.id=b.route_id
      JOIN buses bus ON bus.id=b.bus_id
      ORDER BY b.created_at DESC
      LIMIT 300
      `
    );
    res.json({ bookings: rows });
  } catch (e) {
    next(e);
  }
});

// Bus management
router.post('/buses', async (req, res, next) => {
  try {
    const { bus_number, registration_no, bus_type, capacity, is_active } = req.body || {};
    if (!bus_number || !registration_no) return res.status(400).json({ message: 'bus_number and registration_no required' });
    await query(
      `
      INSERT INTO buses (bus_number, registration_no, bus_type, capacity, is_active)
      VALUES (:bus_number,:registration_no,:bus_type,:capacity,:is_active)
      `,
      {
        bus_number,
        registration_no,
        bus_type: bus_type || 'Ordinary',
        capacity: Number(capacity || 52),
        is_active: is_active == null ? 1 : Number(Boolean(is_active))
      }
    );
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

router.put('/buses/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { bus_number, registration_no, bus_type, capacity, is_active } = req.body || {};
    await query(
      `
      UPDATE buses
      SET bus_number=:bus_number,
          registration_no=:registration_no,
          bus_type=:bus_type,
          capacity=:capacity,
          is_active=:is_active
      WHERE id=:id
      `,
      {
        id,
        bus_number,
        registration_no,
        bus_type,
        capacity: Number(capacity || 52),
        is_active: is_active == null ? 1 : Number(Boolean(is_active))
      }
    );
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

router.delete('/buses/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await query('DELETE FROM buses WHERE id=:id', { id });
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

module.exports = router;

