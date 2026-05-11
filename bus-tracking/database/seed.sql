-- Chennai Smart Bus - seed/sample data (routes, stops, buses, schedules, live tracking)
SET NAMES utf8mb4;
SET time_zone = '+05:30';

-- Stops (key Chennai areas)
INSERT IGNORE INTO stops (name, area, lat, lng) VALUES
('Broadway', 'George Town', 13.0903000, 80.2867000),
('Chennai Central', 'Central', 13.0827000, 80.2707000),
('Egmore', 'Egmore', 13.0768000, 80.2610000),
('T Nagar', 'T Nagar', 13.0418000, 80.2337000),
('Saidapet', 'Saidapet', 13.0212000, 80.2261000),
('Guindy', 'Guindy', 13.0109000, 80.2129000),
('Velachery', 'Velachery', 12.9791000, 80.2214000),
('Adyar', 'Adyar', 13.0067000, 80.2570000),
('Mylapore', 'Mylapore', 13.0336000, 80.2696000),
('Anna Nagar', 'Anna Nagar', 13.0850000, 80.2101000),
('Koyambedu', 'Koyambedu', 13.0685000, 80.2031000),
('Vadapalani', 'Vadapalani', 13.0490000, 80.2123000),
('Nungambakkam', 'Nungambakkam', 13.0604000, 80.2426000),
('Porur', 'Porur', 13.0359000, 80.1588000),
('OMR', 'OMR', 12.9159000, 80.2297000),
('ECR', 'ECR', 12.8970000, 80.2516000),
('Sholinganallur', 'Sholinganallur', 12.8996000, 80.2276000),
('Tambaram', 'Tambaram', 12.9249000, 80.1000000),
('Chromepet', 'Chromepet', 12.9516000, 80.1393000),
('Pallavaram', 'Pallavaram', 12.9675000, 80.1498000),
('Avadi', 'Avadi', 13.1147000, 80.1012000),
('Ambattur', 'Ambattur', 13.1143000, 80.1544000),
('Poonamallee', 'Poonamallee', 13.0474000, 80.0945000),
('Chengalpattu', 'Chengalpattu', 12.6819000, 79.9888000);

-- Routes (GeoJSON LineString coordinates are [lng, lat])
INSERT IGNORE INTO routes (route_code, name, description, distance_km, base_fare, path_geojson) VALUES
('21G', 'Broadway ↔ Tambaram', 'Classic corridor via Central, T Nagar, Guindy, Pallavaram', 33.40, 28.00,
  JSON_OBJECT('type','LineString','coordinates', JSON_ARRAY(
    JSON_ARRAY(80.2867000,13.0903000),
    JSON_ARRAY(80.2707000,13.0827000),
    JSON_ARRAY(80.2610000,13.0768000),
    JSON_ARRAY(80.2426000,13.0604000),
    JSON_ARRAY(80.2337000,13.0418000),
    JSON_ARRAY(80.2261000,13.0212000),
    JSON_ARRAY(80.2129000,13.0109000),
    JSON_ARRAY(80.1498000,12.9675000),
    JSON_ARRAY(80.1393000,12.9516000),
    JSON_ARRAY(80.1000000,12.9249000)
  ))
),
('M27', 'Anna Nagar ↔ Adyar', 'City link via Nungambakkam and T Nagar', 16.20, 18.00,
  JSON_OBJECT('type','LineString','coordinates', JSON_ARRAY(
    JSON_ARRAY(80.2101000,13.0850000),
    JSON_ARRAY(80.2426000,13.0604000),
    JSON_ARRAY(80.2337000,13.0418000),
    JSON_ARRAY(80.2570000,13.0067000)
  ))
),
('60A', 'Koyambedu ↔ Sholinganallur', 'Tech corridor access via Guindy, Velachery, OMR', 26.30, 24.00,
  JSON_OBJECT('type','LineString','coordinates', JSON_ARRAY(
    JSON_ARRAY(80.2031000,13.0685000),
    JSON_ARRAY(80.2129000,13.0109000),
    JSON_ARRAY(80.2214000,12.9791000),
    JSON_ARRAY(80.2297000,12.9159000),
    JSON_ARRAY(80.2276000,12.8996000)
  ))
),
('109', 'Porur ↔ Chennai Central', 'Connector via Vadapalani and Nungambakkam', 19.10, 20.00,
  JSON_OBJECT('type','LineString','coordinates', JSON_ARRAY(
    JSON_ARRAY(80.1588000,13.0359000),
    JSON_ARRAY(80.2123000,13.0490000),
    JSON_ARRAY(80.2426000,13.0604000),
    JSON_ARRAY(80.2707000,13.0827000)
  ))
),
('570', 'Avadi ↔ Broadway', 'North-west to city hub via Ambattur and Anna Nagar', 29.50, 26.00,
  JSON_OBJECT('type','LineString','coordinates', JSON_ARRAY(
    JSON_ARRAY(80.1012000,13.1147000),
    JSON_ARRAY(80.1544000,13.1143000),
    JSON_ARRAY(80.2101000,13.0850000),
    JSON_ARRAY(80.2867000,13.0903000)
  ))
),
('45E', 'Chennai Central ↔ ECR', 'Beach-side run via Mylapore and Adyar', 21.80, 22.00,
  JSON_OBJECT('type','LineString','coordinates', JSON_ARRAY(
    JSON_ARRAY(80.2707000,13.0827000),
    JSON_ARRAY(80.2696000,13.0336000),
    JSON_ARRAY(80.2570000,13.0067000),
    JSON_ARRAY(80.2516000,12.8970000)
  ))
),
('588', 'Chengalpattu ↔ Tambaram', 'Suburban fast link via Pallavaram and Chromepet', 41.20, 34.00,
  JSON_OBJECT('type','LineString','coordinates', JSON_ARRAY(
    JSON_ARRAY(79.9888000,12.6819000),
    JSON_ARRAY(80.1000000,12.9249000),
    JSON_ARRAY(80.1498000,12.9675000),
    JSON_ARRAY(80.1393000,12.9516000),
    JSON_ARRAY(80.1000000,12.9249000)
  ))
);

-- Buses
INSERT IGNORE INTO buses (bus_number, registration_no, bus_type, capacity, is_active) VALUES
('MTC 21G', 'TN-01-BU-2107', 'Express', 52, 1),
('MTC M27', 'TN-01-BU-2701', 'Deluxe', 48, 1),
('MTC 60A', 'TN-01-BU-6001', 'AC', 44, 1),
('MTC 109', 'TN-01-BU-1099', 'Ordinary', 52, 1),
('MTC 570', 'TN-02-BU-5705', 'Express', 52, 1),
('MTC 45E', 'TN-01-BU-4505', 'Deluxe', 48, 1),
('MTC 588', 'TN-19-BU-5888', 'Express', 52, 1);

-- Route stops mapping
-- Helper: resolve IDs by names
SET @r21g := (SELECT id FROM routes WHERE route_code='21G');
SET @rm27 := (SELECT id FROM routes WHERE route_code='M27');
SET @r60a := (SELECT id FROM routes WHERE route_code='60A');
SET @r109 := (SELECT id FROM routes WHERE route_code='109');
SET @r570 := (SELECT id FROM routes WHERE route_code='570');
SET @r45e := (SELECT id FROM routes WHERE route_code='45E');
SET @r588 := (SELECT id FROM routes WHERE route_code='588');

SET @sBroadway := (SELECT id FROM stops WHERE name='Broadway');
SET @sCentral := (SELECT id FROM stops WHERE name='Chennai Central');
SET @sEgmore := (SELECT id FROM stops WHERE name='Egmore');
SET @sTNagar := (SELECT id FROM stops WHERE name='T Nagar');
SET @sSaidapet := (SELECT id FROM stops WHERE name='Saidapet');
SET @sGuindy := (SELECT id FROM stops WHERE name='Guindy');
SET @sPallavaram := (SELECT id FROM stops WHERE name='Pallavaram');
SET @sChromepet := (SELECT id FROM stops WHERE name='Chromepet');
SET @sTambaram := (SELECT id FROM stops WHERE name='Tambaram');
SET @sAnnaNagar := (SELECT id FROM stops WHERE name='Anna Nagar');
SET @sNungambakkam := (SELECT id FROM stops WHERE name='Nungambakkam');
SET @sAdyar := (SELECT id FROM stops WHERE name='Adyar');
SET @sKoyambedu := (SELECT id FROM stops WHERE name='Koyambedu');
SET @sVelachery := (SELECT id FROM stops WHERE name='Velachery');
SET @sOMR := (SELECT id FROM stops WHERE name='OMR');
SET @sShol := (SELECT id FROM stops WHERE name='Sholinganallur');
SET @sPorur := (SELECT id FROM stops WHERE name='Porur');
SET @sVadapalani := (SELECT id FROM stops WHERE name='Vadapalani');
SET @sAvadi := (SELECT id FROM stops WHERE name='Avadi');
SET @sAmbattur := (SELECT id FROM stops WHERE name='Ambattur');
SET @sMylapore := (SELECT id FROM stops WHERE name='Mylapore');
SET @sECR := (SELECT id FROM stops WHERE name='ECR');
SET @sCheng := (SELECT id FROM stops WHERE name='Chengalpattu');

INSERT IGNORE INTO route_stops (route_id, stop_id, stop_order, approx_minutes_from_start) VALUES
(@r21g, @sBroadway, 1, 0),
(@r21g, @sCentral, 2, 6),
(@r21g, @sEgmore, 3, 10),
(@r21g, @sNungambakkam, 4, 18),
(@r21g, @sTNagar, 5, 26),
(@r21g, @sSaidapet, 6, 32),
(@r21g, @sGuindy, 7, 38),
(@r21g, @sPallavaram, 8, 55),
(@r21g, @sChromepet, 9, 60),
(@r21g, @sTambaram, 10, 70),

(@rm27, @sAnnaNagar, 1, 0),
(@rm27, @sNungambakkam, 2, 14),
(@rm27, @sTNagar, 3, 24),
(@rm27, @sAdyar, 4, 40),

(@r60a, @sKoyambedu, 1, 0),
(@r60a, @sGuindy, 2, 28),
(@r60a, @sVelachery, 3, 38),
(@r60a, @sOMR, 4, 55),
(@r60a, @sShol, 5, 65),

(@r109, @sPorur, 1, 0),
(@r109, @sVadapalani, 2, 14),
(@r109, @sNungambakkam, 3, 24),
(@r109, @sCentral, 4, 40),

(@r570, @sAvadi, 1, 0),
(@r570, @sAmbattur, 2, 14),
(@r570, @sAnnaNagar, 3, 28),
(@r570, @sBroadway, 4, 48),

(@r45e, @sCentral, 1, 0),
(@r45e, @sMylapore, 2, 18),
(@r45e, @sAdyar, 3, 28),
(@r45e, @sECR, 4, 55),

(@r588, @sCheng, 1, 0),
(@r588, @sTambaram, 2, 35),
(@r588, @sPallavaram, 3, 50),
(@r588, @sChromepet, 4, 55),
(@r588, @sTambaram, 5, 62);

-- Schedules (simple daily)
SET @b21g := (SELECT id FROM buses WHERE bus_number='MTC 21G');
SET @bm27 := (SELECT id FROM buses WHERE bus_number='MTC M27');
SET @b60a := (SELECT id FROM buses WHERE bus_number='MTC 60A');
SET @b109 := (SELECT id FROM buses WHERE bus_number='MTC 109');
SET @b570 := (SELECT id FROM buses WHERE bus_number='MTC 570');
SET @b45e := (SELECT id FROM buses WHERE bus_number='MTC 45E');
SET @b588 := (SELECT id FROM buses WHERE bus_number='MTC 588');

INSERT IGNORE INTO schedules (route_id, bus_id, start_stop_id, end_stop_id, start_time, end_time, frequency_mins) VALUES
(@r21g, @b21g, @sBroadway, @sTambaram, '06:00:00', '09:00:00', 12),
(@rm27, @bm27, @sAnnaNagar, @sAdyar, '06:30:00', '08:15:00', 10),
(@r60a, @b60a, @sKoyambedu, @sShol, '07:00:00', '09:10:00', 15),
(@r109, @b109, @sPorur, @sCentral, '06:15:00', '08:20:00', 18),
(@r570, @b570, @sAvadi, @sBroadway, '06:10:00', '08:50:00', 20),
(@r45e, @b45e, @sCentral, @sECR, '07:20:00', '09:30:00', 20),
(@r588, @b588, @sCheng, @sTambaram, '05:40:00', '09:00:00', 30);

-- Initial live tracking snapshots (server will continuously simulate)
INSERT IGNORE INTO live_tracking (bus_id, route_id, schedule_id, lat, lng, heading_deg, speed_kmph, occupancy_pct, delay_mins, current_stop_id, next_stop_id, eta_to_next_stop_mins)
SELECT
  s.bus_id,
  s.route_id,
  s.id AS schedule_id,
  st.lat,
  st.lng,
  90,
  18,
  FLOOR(15 + RAND()*60),
  FLOOR(RAND()*8),
  rs.stop_id AS current_stop_id,
  (
    SELECT rs2.stop_id
    FROM route_stops rs2
    WHERE rs2.route_id = rs.route_id AND rs2.stop_order = rs.stop_order + 1
    LIMIT 1
  ) AS next_stop_id,
  FLOOR(2 + RAND()*8) AS eta_to_next_stop_mins
FROM schedules s
JOIN route_stops rs ON rs.route_id = s.route_id AND rs.stop_order = 1
JOIN stops st ON st.id = rs.stop_id;

