import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Email o contraseña incorrectos');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex">

      {/* ── Lado izquierdo — ilustración / branding ─────────────── */}
      <div
        className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 50%, #06B6D4 100%)' }}
      >
        {/* Círculos decorativos */}
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full opacity-20" style={{ background: 'white' }} />
        <div className="absolute -bottom-32 -right-16 w-[500px] h-[500px] rounded-full opacity-10" style={{ background: 'white' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full opacity-10" style={{ background: 'white' }} />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-xl backdrop-blur-sm">
            ⚡
          </div>
          <span className="text-white font-bold text-xl tracking-wide">QFLOW</span>
        </div>

        {/* Copy central */}
        <div className="relative z-10 space-y-6">
          <div className="space-y-3">
            <h2 className="text-white font-extrabold text-5xl leading-tight">
              Gestión de turnos<br />sin fricción
            </h2>
            <p className="text-white/70 text-lg leading-relaxed max-w-sm">
              Plataforma SaaS para clínicas, bancos e instituciones. Kiosco, backoffice y pantalla de llamado en tiempo real.
            </p>
          </div>

          {/* Stats decorativos */}
          <div className="flex gap-6">
            {[['⚡', 'Tiempo real', 'WebSocket'], ['🎯', 'Sin código', '100% config'], ['🏢', 'Multi-tenant', 'Aislado']].map(([icon, title, sub]) => (
              <div key={title} className="bg-white/10 backdrop-blur-sm rounded-2xl px-4 py-3 border border-white/20">
                <p className="text-xl mb-1">{icon}</p>
                <p className="text-white font-semibold text-sm">{title}</p>
                <p className="text-white/50 text-xs">{sub}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <p className="relative z-10 text-white/40 text-sm">© 2024 QFLOW — SaaS de atención al cliente</p>
      </div>

      {/* ── Lado derecho — formulario ────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-sm">

          {/* Logo mobile */}
          <div className="lg:hidden flex items-center gap-2 mb-10">
            <span className="text-2xl">⚡</span>
            <span className="font-bold text-xl text-gray-900">QFLOW</span>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Bienvenido</h1>
            <p className="text-gray-400 mt-1">Ingresá a tu cuenta para continuar</p>
          </div>

          {error && (
            <div className="mb-5 flex items-center gap-3 p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm">
              <span className="text-lg">⚠️</span>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <input
                type="email"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white transition-all text-sm"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="tu@email.com"
                required
                autoComplete="email"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Contraseña</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  className="w-full px-4 py-3 pr-12 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white transition-all text-sm"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-lg"
                  tabIndex={-1}
                >
                  {showPwd ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl font-semibold text-white text-sm transition-all duration-150 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              style={{ background: loading ? '#93C5FD' : 'linear-gradient(135deg, #1E40AF, #3B82F6)' }}
            >
              {loading ? (
                <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Ingresando...</>
              ) : 'Ingresar →'}
            </button>
          </form>

          {/* Demo credentials */}
          <div className="mt-8 p-4 bg-gray-50 rounded-xl border border-gray-100 space-y-2">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Cuentas demo</p>
            {[
              ['🔴', 'Superadmin', 'super@qflow.app', 'superadmin123'],
              ['🔵', 'Admin', 'admin@clinicasanjose.com', 'admin123'],
              ['🟢', 'Operador', 'operador@clinicasanjose.com', 'operador123'],
            ].map(([dot, role, email, pwd]) => (
              <button
                key={email}
                type="button"
                onClick={() => setForm({ email, password: pwd })}
                className="w-full flex items-center gap-3 text-left px-3 py-2 rounded-lg hover:bg-white transition-colors group"
              >
                <span>{dot}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-700">{role}</p>
                  <p className="text-xs text-gray-400 truncate">{email}</p>
                </div>
                <span className="text-xs text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity">usar →</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
