import React, { useState } from 'react';
import { Layers, Lock, Mail, ShieldCheck, UserPlus } from 'lucide-react';
import { DbSyncStatus } from '../lib/crmRepository';
import { TeamNode } from '../types/crm';

interface LoginPageProps {
  team: TeamNode[];
  dbStatus: DbSyncStatus;
  onLoginSuccess: (user: TeamNode) => void;
  onBootstrapFounder: (founder: TeamNode) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  team,
  dbStatus,
  onLoginSuccess,
  onBootstrapFounder,
}) => {
  const hasUsers = team.length > 0;
  const [mode, setMode] = useState<'login' | 'setup'>(hasUsers ? 'login' : 'setup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const normalizedEmail = email.trim().toLowerCase();
    const matched = team.find(
      (u) => u.email.trim().toLowerCase() === normalizedEmail
    );

    if (!matched) {
      setError('No account found with this email. Ask your Founder/Admin to provision your user.');
      return;
    }

    if (matched.status === 'Suspended') {
      setError('This account has been suspended by the Founder.');
      return;
    }

    if (matched.password && matched.password !== password) {
      setError('Incorrect password. Please try again.');
      return;
    }

    onLoginSuccess(matched);
  };

  const handleBootstrap = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || password.length < 4) {
      setError('Enter your name, valid email, and a password (min 4 characters).');
      return;
    }

    const founder: TeamNode = {
      id: `u-founder-${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      roleTitle: 'Founder & Group CEO',
      roleId: 'founder',
      businessId: 'all',
      reportsTo: null,
      level: 1,
      activeTasks: 0,
      status: 'Active',
    };

    onBootstrapFounder(founder);
  };

  return (
    <div className="flex min-h-screen w-screen items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-xl">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-base font-semibold tracking-tight text-slate-900">
                Strata OS
              </span>
              <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                CRM
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Multi-Business Founder &amp; Team Platform
            </p>
          </div>
        </div>

        {/* DB Status Banner */}
        <div className="mt-5 flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px]">
          <span className="font-medium text-slate-600">Supabase Sync</span>
          <span
            className={`font-semibold ${
              dbStatus === 'connected'
                ? 'text-emerald-600'
                : dbStatus === 'schema_pending'
                ? 'text-amber-600'
                : 'text-slate-500'
            }`}
          >
            {dbStatus === 'connected'
              ? '● Connected & Live'
              : dbStatus === 'schema_pending'
              ? '● Schema Pending (Run SQL)'
              : dbStatus === 'connecting'
              ? '● Connecting...'
              : '● Local Session'}
          </span>
        </div>

        {/* Mode Toggle */}
        <div className="mt-5 grid grid-cols-2 rounded-lg bg-slate-100 p-1 text-xs font-medium">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`rounded-md py-1.5 transition ${
              mode === 'login'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Employee / Founder Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('setup');
              setError('');
            }}
            className={`rounded-md py-1.5 transition ${
              mode === 'setup'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            First-Time Founder Setup
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {error}
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="mt-5 space-y-4 text-xs">
            <div>
              <label className="mb-1 block font-medium text-slate-700">Work Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-slate-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block font-medium text-slate-700">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-slate-400 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800"
            >
              <ShieldCheck className="h-4 w-4" /> Sign In to Strata OS
            </button>

            {!hasUsers && (
              <p className="text-center text-[11px] text-slate-500">
                No users exist yet. Switch to{' '}
                <button
                  type="button"
                  onClick={() => setMode('setup')}
                  className="font-semibold text-indigo-600 hover:underline"
                >
                  First-Time Founder Setup
                </button>{' '}
                to create the admin account.
              </p>
            )}
          </form>
        ) : (
          <form onSubmit={handleBootstrap} className="mt-5 space-y-4 text-xs">
            <div>
              <label className="mb-1 block font-medium text-slate-700">
                Founder Full Name
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Karthik Reddy"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-slate-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-medium text-slate-700">
                Founder Work Email
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="karthik@company.com"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-slate-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-medium text-slate-700">
                Create Password
              </label>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 4 characters"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-slate-400 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
            >
              <UserPlus className="h-4 w-4" /> Create Founder Account &amp; Enter
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
