import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../state/auth';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

export default function TopNav() {
  const { user, logout, isAdmin } = useAuth();
  const nav = useNavigate();

  return (
    <div className="fixed top-4 left-0 right-0 z-50 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto glass rounded-3xl px-4 sm:px-6 py-3 flex items-center justify-between">
        <Link to={user ? '/app' : '/'} className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-primary/50 to-teal/45 shadow-soft" />
          <div>
            <div className="text-sm font-semibold tracking-tight text-cream">Chennai Smart Bus</div>
            <div className="text-[11px] text-cream/65 -mt-0.5">Real-time tracking + booking</div>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <div className="hidden sm:flex items-center gap-2">
                <div className="text-xs text-cream/70">Signed in as</div>
                <Badge tone={isAdmin ? 'primary' : 'teal'}>{isAdmin ? 'Admin' : 'User'}</Badge>
                <div className="text-xs font-semibold text-cream">{user.name}</div>
              </div>
              {isAdmin ? (
                <Button variant="ghost" onClick={() => nav('/admin')}>Admin</Button>
              ) : null}
              <Button
                variant="ghost"
                onClick={() => {
                  logout();
                  nav('/');
                }}
              >
                Logout
              </Button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="ghost" onClick={() => nav('/login')}>Login</Button>
              <Button onClick={() => nav('/register')}>Get Started</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

