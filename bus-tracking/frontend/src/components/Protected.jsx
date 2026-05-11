import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../state/auth';
import LoadingScreen from './ui/LoadingScreen';

export function Protected({ children }) {
  const { isAuthed, booting } = useAuth();
  const loc = useLocation();
  if (booting) return <LoadingScreen />;
  if (!isAuthed) return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  return children;
}

export function AdminOnly({ children }) {
  const { isAuthed, isAdmin, booting } = useAuth();
  const loc = useLocation();
  if (booting) return <LoadingScreen />;
  if (!isAuthed) return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  if (!isAdmin) return <Navigate to="/app" replace />;
  return children;
}

