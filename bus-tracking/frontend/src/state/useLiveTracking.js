import { useEffect, useMemo, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import api from '../lib/api';

export function useLiveTracking() {
  const [updates, setUpdates] = useState([]);
  const [connected, setConnected] = useState(false);
  const [lastTs, setLastTs] = useState(null);
  const socketRef = useRef(null);

  useEffect(() => {
    let alive = true;
    async function bootstrap() {
      try {
        const { data } = await api.get('/tracking/live');
        if (!alive) return;
        setUpdates(data.updates || []);
      } catch {}
    }
    bootstrap();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const url = import.meta.env.VITE_SOCKET_URL || 'http://localhost:4000';
    const socket = io(url, { transports: ['websocket'] });
    socketRef.current = socket;

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('tracking:update', (payload) => {
      if (!payload?.updates) return;
      setLastTs(payload.ts || Date.now());
      setUpdates((prev) => {
        const map = new Map(prev.map((u) => [u.bus_id, u]));
        for (const u of payload.updates) {
          const existing = map.get(u.bus_id) || {};
          map.set(u.bus_id, {
            ...existing,
            bus_id: u.bus_id,
            route_id: u.route_id,
            schedule_id: u.schedule_id,
            pos: { lat: u.lat, lng: u.lng, heading_deg: u.heading_deg },
            stats: {
              speed_kmph: u.speed_kmph,
              occupancy_pct: u.occupancy_pct,
              delay_mins: u.delay_mins,
              eta_to_next_stop_mins: u.eta_to_next_stop_mins
            },
            stop: { current: u.current_stop?.name || null, next: u.next_stop?.name || null }
          });
        }
        return Array.from(map.values());
      });
    });

    return () => {
      socket.removeAllListeners();
      socket.close();
    };
  }, []);

  const byRoute = useMemo(() => {
    const m = new Map();
    for (const u of updates) {
      const list = m.get(u.route_id) || [];
      list.push(u);
      m.set(u.route_id, list);
    }
    return m;
  }, [updates]);

  return { updates, byRoute, connected, lastTs };
}

