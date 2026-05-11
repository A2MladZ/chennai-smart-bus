import React from 'react';
import AppShell from '../layouts/AppShell';
import GlassCard from '../components/ui/GlassCard';
import Badge from '../components/ui/Badge';
import { useAuth } from '../state/auth';

export default function Profile() {
  const { user, isAdmin } = useAuth();

  return (
    <AppShell title="Profile">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-5">
        <GlassCard>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-cream">Account</div>
              <div className="text-xs text-cream/60 mt-1">JWT-authenticated session</div>
            </div>
            <Badge tone={isAdmin ? 'primary' : 'teal'}>{isAdmin ? 'Admin' : 'User'}</Badge>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Info title="Name" value={user?.name || '—'} />
            <Info title="Email" value={user?.email || '—'} />
            <Info title="Phone" value={user?.phone || '—'} />
            <Info title="Role" value={user?.role || '—'} />
          </div>
        </GlassCard>

        <GlassCard className="h-fit">
          <div className="text-sm font-semibold text-cream">Profile features</div>
          <div className="mt-3 text-sm text-cream/75 leading-relaxed">
            In this beginner-friendly demo, profile editing is intentionally minimal. The backend includes secure password
            hashing for registration and JWT for session validation.
          </div>
        </GlassCard>
      </div>
    </AppShell>
  );
}

function Info({ title, value }) {
  return (
    <div className="rounded-3xl border border-cream/12 bg-cream/6 px-4 py-3">
      <div className="text-[10px] uppercase tracking-wide text-cream/55">{title}</div>
      <div className="text-sm font-semibold text-cream mt-1 break-words">{value}</div>
    </div>
  );
}

