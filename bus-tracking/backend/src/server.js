require('dotenv').config();

const http = require('http');
const { Server } = require('socket.io');
const { createApp } = require('./app');
const { startTracker } = require('./services/tracker');

const app = createApp();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN?.split(',') || true,
    credentials: true
  }
});

io.on('connection', (socket) => {
  socket.emit('hello', { ok: true, message: 'Connected to Chennai Smart Bus live tracking' });
});

startTracker(io).catch((e) => {
  // eslint-disable-next-line no-console
  console.error('Tracker failed to start', e);
});

const port = Number(process.env.PORT || 4000);
server.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Backend listening on http://localhost:${port}`);
});

