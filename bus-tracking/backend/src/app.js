const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const routesRoutes = require('./routes/routes');
const busesRoutes = require('./routes/buses');
const trackingRoutes = require('./routes/tracking');
const bookingsRoutes = require('./routes/bookings');
const adminRoutes = require('./routes/admin');

function createApp() {
  const app = express();

  app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') || true, credentials: true }));
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (req, res) => res.json({ ok: true, name: 'chennai-smart-bus-backend' }));

  app.use('/api/auth', authRoutes);
  app.use('/api/routes', routesRoutes);
  app.use('/api/buses', busesRoutes);
  app.use('/api/tracking', trackingRoutes);
  app.use('/api/bookings', bookingsRoutes);
  app.use('/api/admin', adminRoutes);

  app.use((err, req, res, next) => {
    // eslint-disable-next-line no-console
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  });

  return app;
}

module.exports = { createApp };

