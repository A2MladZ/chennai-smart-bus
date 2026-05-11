import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import LiveTracking from './pages/LiveTracking';
import SearchBuses from './pages/SearchBuses';
import RoutePlanner from './pages/RoutePlanner';
import Booking from './pages/Booking';
import Ticket from './pages/Ticket';
import BookingHistory from './pages/BookingHistory';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';
import { Protected, AdminOnly } from './components/Protected';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/app"
        element={
          <Protected>
            <Dashboard />
          </Protected>
        }
      />
      <Route
        path="/app/live"
        element={
          <Protected>
            <LiveTracking />
          </Protected>
        }
      />
      <Route
        path="/app/search"
        element={
          <Protected>
            <SearchBuses />
          </Protected>
        }
      />
      <Route
        path="/app/plan"
        element={
          <Protected>
            <RoutePlanner />
          </Protected>
        }
      />
      <Route
        path="/app/booking"
        element={
          <Protected>
            <Booking />
          </Protected>
        }
      />
      <Route
        path="/app/ticket/:id"
        element={
          <Protected>
            <Ticket />
          </Protected>
        }
      />
      <Route
        path="/app/history"
        element={
          <Protected>
            <BookingHistory />
          </Protected>
        }
      />
      <Route
        path="/app/profile"
        element={
          <Protected>
            <Profile />
          </Protected>
        }
      />
      <Route
        path="/admin"
        element={
          <AdminOnly>
            <AdminDashboard />
          </AdminOnly>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

