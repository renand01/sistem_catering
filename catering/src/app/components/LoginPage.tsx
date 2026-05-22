import { Lock, Mail, Eye, EyeOff, Shield } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { API_URL } from '../../lib/api';
import { setAdminSession } from '../../lib/adminApi';
import { AuthLayout } from './auth/AuthLayout';
import { AuthFormField } from './auth/AuthFormField';

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const resp = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await resp.json();
      if (!resp.ok || !data.token) {
        setError(data?.message || 'Email atau password salah');
        return;
      }

      if (data.role && data.role !== 'admin') {
        setError('Akun ini bukan akun admin');
        return;
      }

      setAdminSession(data.token, data.user);
      navigate('/admin', { replace: true });
    } catch {
      setError('Gagal terhubung ke server. Pastikan backend sudah berjalan.');
    } finally {
      setLoading(false);
    }
  };

  const demoBox =
    import.meta.env.DEV ? (
      <div className="mt-4 p-3 rounded-lg bg-stone-50 border border-stone-200 text-xs text-stone-600">
        <p className="font-medium text-stone-700 mb-0.5">Demo</p>
        <p>admin@catercase.com · admin123</p>
      </div>
    ) : null;

  return (
    <AuthLayout
      variant="admin"
      title="Masuk ke dashboard"
      subtitle="Kelola paket, pesanan, chat, dan verifikasi pembayaran"
      icon={Shield}
      demoBox={demoBox}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthFormField
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="admin@catercase.com"
          icon={Mail}
          accent="admin"
          required
        />
        <AuthFormField
          label="Password"
          type={showPassword ? 'text' : 'password'}
          value={password}
          onChange={setPassword}
          placeholder="••••••••"
          icon={Lock}
          accent="admin"
          required
          rightSlot={
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="p-1 text-stone-400 hover:text-stone-600 rounded"
              aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          }
        />

        {error && (
          <p className="text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg px-3 py-2.5">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || !email || !password}
          className="w-full py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Memproses...' : 'Masuk'}
        </button>
      </form>
    </AuthLayout>
  );
}
