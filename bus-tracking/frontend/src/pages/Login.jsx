import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import GlassCard from '../components/ui/GlassCard';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { useAuth } from '../state/auth';

export default function Login() {
  const nav = useNavigate();
  const loc = useLocation();
  const { login } = useAuth();
  const [email, setEmail] = useState('user@csb.local');
  const [password, setPassword] = useState('User@123');
  const [err, setErr] = useState(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      await login(email, password);
      nav(loc.state?.from || '/app');
    } catch (e2) {
      setErr(e2?.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 sm:px-6 pt-28 pb-12">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <GlassCard className="p-6 sm:p-7 ring-palette">
          <div className="text-2xl font-semibold tracking-tight text-cream">Welcome back</div>
          <div className="text-sm text-cream/65 mt-1">Sign in to track buses and book tickets.</div>

          <form className="mt-6 space-y-4" onSubmit={onSubmit}>
            <Input label="Email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
            {err ? <div className="text-sm text-primary">{err}</div> : null}
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Signing in…' : 'Login'}
            </Button>
          </form>

          <div className="mt-5 text-sm text-cream/70">
            New here?{' '}
            <Link className="text-cream underline decoration-primary/60 hover:decoration-primary" to="/register">
              Create an account
            </Link>
          </div>

          <div className="mt-6 text-xs text-cream/55">
            Demo: <span className="text-cream/80">user@csb.local / User@123</span> • Admin:{' '}
            <span className="text-cream/80">admin@csb.local / Admin@123</span>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}

