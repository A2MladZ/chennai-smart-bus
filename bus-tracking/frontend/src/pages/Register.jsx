import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import GlassCard from '../components/ui/GlassCard';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { useAuth } from '../state/auth';

export default function Register() {
  const nav = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [err, setErr] = useState(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      await register(form);
      nav('/app');
    } catch (e2) {
      setErr(e2?.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 sm:px-6 pt-28 pb-12">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <GlassCard className="p-6 sm:p-7 ring-palette">
          <div className="text-2xl font-semibold tracking-tight text-cream">Create account</div>
          <div className="text-sm text-cream/65 mt-1">Start tracking and booking across Chennai.</div>

          <form className="mt-6 space-y-4" onSubmit={onSubmit}>
            <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input label="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Input label="Phone (optional)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <Input
              label="Password"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Min 6 characters"
            />
            {err ? <div className="text-sm text-primary">{err}</div> : null}
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Creating…' : 'Register'}
            </Button>
          </form>

          <div className="mt-5 text-sm text-cream/70">
            Already have an account?{' '}
            <Link className="text-cream underline decoration-primary/60 hover:decoration-primary" to="/login">
              Login
            </Link>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}

