import React, { useState } from 'react';
import { Layers, Lock, Mail, ShieldCheck } from 'lucide-react';
import { TeamNode } from '../types/crm';

interface LoginPageProps {
  team: TeamNode[];
  onLoginSuccess: (user: TeamNode) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  team,
  onLoginSuccess,
}) => {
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
      setError('No account found with this email. Contact your Founder/Admin.');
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

        <div className="mt-6 border-t border-slate-100 pt-5">
          <h1 className="text-sm font-semibold text-slate-900">Sign In</h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Enter your work email and password to access your workspace
          </p>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="mt-4 space-y-4 text-xs">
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
        </form>
      </div>
    </div>
  );
};
