const { query } = require('../db');

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function bearingDeg(lat1, lon1, lat2, lon2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const toDeg = (r) => (r * 180) / Math.PI;
  const y = Math.sin(toRad(lon2 - lon1)) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(toRad(lon2 - lon1));
  const brng = toDeg(Math.atan2(y, x));
  return (brng + 360) % 360;
}

function pickOccupancy(prev) {
  const drift = (Math.random() - 0.5) * 12;
  return clamp(Math.round(prev + drift), 8, 96);
}

function pickDelay(prev) {
  const drift = (Math.random() - 0.5) * 2.5;
  return clamp(Math.round(prev + drift), 0, 18);
}

async function loadTrackingContext() {
  const rows = await query(
    `
    SELECT
      lt.bus_id,
      lt.route_id,
      lt.schedule_id,
      lt.lat,
      lt.lng,
      lt.speed_kmph,
      lt.occupancy_pct,
      lt.delay_mins,
      r.route_code,
      r.name AS route_name,
      r.base_fare,
      r.distance_km,
      r.path_geojson,
      b.bus_number,
      b.capacity
    FROM live_tracking lt
    JOIN routes r ON r.id = lt.route_id
    JOIN buses b ON b.id = lt.bus_id
    `
  );

  const stopRows = await query(
    `
    SELECT
      rs.route_id,
      rs.stop_order,
      rs.approx_minutes_from_start,
      s.id AS stop_id,
      s.name AS stop_name,
      s.lat,
      s.lng
    FROM route_stops rs
    JOIN stops s ON s.id = rs.stop_id
    ORDER BY rs.route_id ASC, rs.stop_order ASC
    `
  );

  const routeStops = new Map();
  for (const r of stopRows) {
    const list = routeStops.get(r.route_id) || [];
    list.push(r);
    routeStops.set(r.route_id, list);
  }

  return { rows, routeStops };
}

function normalizeGeoJSON(pathGeo) {
  const coords = pathGeo?.coordinates || [];
  // stored as [lng,lat]
  return coords.map((c) => ({ lng: Number(c[0]), lat: Number(c[1]) })).filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng));
}

function nearestStopIndex(stops, lat, lng) {
  if (!stops?.length) return 0;
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i < stops.length; i++) {
    const dLat = Number(stops[i].lat) - lat;
    const dLng = Number(stops[i].lng) - lng;
    const d2 = dLat * dLat + dLng * dLng;
    if (d2 < bestD) {
      bestD = d2;
      best = i;
    }
  }
  return best;
}

async function startTracker(io) {
  const tickMs = Number(process.env.TRACKING_TICK_MS || 1000);
  const { rows, routeStops } = await loadTrackingContext();

  // Per-bus in-memory cursor along route polyline
  const state = new Map();
  for (const r of rows) {
    const geo = typeof r.path_geojson === 'string' ? JSON.parse(r.path_geojson) : r.path_geojson;
    const line = normalizeGeoJSON(geo);
    const stops = routeStops.get(r.route_id) || [];
    const startIdx = 0;
    state.set(r.bus_id, {
      bus_id: r.bus_id,
      route_id: r.route_id,
      schedule_id: r.schedule_id,
      line,
      cursor: startIdx + Math.random() * 0.8,
      speed_kmph: Number(r.speed_kmph || 18),
      occupancy_pct: Number(r.occupancy_pct || 25),
      delay_mins: Number(r.delay_mins || 0),
      stops
    });
  }

  async function tick() {
    const updates = [];

    for (const [busId, s] of state) {
      if (!s.line.length) continue;

      // advance cursor by a small delta (simulated; not geo-accurate)
      const base = 0.035; // tuned for visual smoothness
      const speedBoost = clamp((s.speed_kmph - 12) / 30, 0, 1) * 0.03;
      s.cursor += base + speedBoost + (Math.random() - 0.5) * 0.01;
      if (s.cursor >= s.line.length - 1) s.cursor = 0;
      if (s.cursor < 0) s.cursor = 0;

      const i = Math.floor(s.cursor);
      const t = s.cursor - i;
      const p1 = s.line[i];
      const p2 = s.line[i + 1] || s.line[0];

      const lat = lerp(p1.lat, p2.lat, t);
      const lng = lerp(p1.lng, p2.lng, t);
      const heading = bearingDeg(p1.lat, p1.lng, p2.lat, p2.lng);

      s.occupancy_pct = pickOccupancy(s.occupancy_pct);
      s.delay_mins = pickDelay(s.delay_mins);

      const stopIdx = nearestStopIndex(s.stops, lat, lng);
      const currentStop = s.stops[stopIdx] || null;
      const nextStop = s.stops[Math.min(stopIdx + 1, s.stops.length - 1)] || null;
      const eta = nextStop ? clamp(3 + Math.round(Math.random() * 8) + s.delay_mins, 2, 25) : null;

      updates.push({
        bus_id: busId,
        route_id: s.route_id,
        schedule_id: s.schedule_id,
        lat,
        lng,
        heading_deg: heading,
        speed_kmph: s.speed_kmph,
        occupancy_pct: s.occupancy_pct,
        delay_mins: s.delay_mins,
        current_stop: currentStop
          ? { id: currentStop.stop_id, name: currentStop.stop_name, order: currentStop.stop_order }
          : null,
        next_stop: nextStop ? { id: nextStop.stop_id, name: nextStop.stop_name, order: nextStop.stop_order } : null,
        eta_to_next_stop_mins: eta
      });

      // Persist latest snapshot (best-effort; keep queries light)
      query(
        `
        UPDATE live_tracking
        SET lat=:lat, lng=:lng, heading_deg=:heading, occupancy_pct=:occ, delay_mins=:delay,
            current_stop_id=:curStop, next_stop_id=:nextStop, eta_to_next_stop_mins=:eta
        WHERE bus_id=:busId
        `,
        {
          lat,
          lng,
          heading: heading,
          occ: s.occupancy_pct,
          delay: s.delay_mins,
          curStop: currentStop ? currentStop.stop_id : null,
          nextStop: nextStop ? nextStop.stop_id : null,
          eta,
          busId
        }
      ).catch(() => {});
    }

    io.emit('tracking:update', { ts: Date.now(), updates });
  }

  setInterval(tick, tickMs);
}

module.exports = { startTracker };

