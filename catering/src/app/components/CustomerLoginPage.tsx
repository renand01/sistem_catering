import { Lock, Mail, User, Phone, Eye, EyeOff, UserCircle } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { API_URL } from '../../lib/api';
import { setCustomerSession } from '../../lib/customerApi';
import { AuthLayout } from './auth/AuthLayout';
import { AuthFormField } from './auth/AuthFormField';

export function CustomerLoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Password minimal 6 karakter');
      return;
    }
    if (mode === 'register' && (!name.trim() || phone.trim().length < 10)) {
      setError('Nama wajib diisi dan nomor telepon minimal 10 digit');
      return;
    }

    setLoading(true);
    try {
      const endpoint =
        mode === 'login'
          ? `${API_URL}/auth/customer/login`
          : `${API_URL}/auth/customer/register`;

      const body =
        mode === 'login'
          ? { email: email.trim(), password }
          : { email: email.trim(), password, name: name.trim(), phone: phone.trim() };

      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await resp.json();
      if (!resp.ok || !data.token) {
        setError(data?.message || 'Gagal masuk');
        return;
      }

      if (data.role && data.role !== 'customer') {
        setError('Gunakan portal admin untuk akun administrator');
        return;
      }

      setCustomerSession(data.token, data.user);
      navigate('/pelanggan', { replace: true });
    } catch {
      setError('Tidak dapat terhubung ke server. Pastikan backend sudah berjalan.');
    } finally {
      setLoading(false);
    }
  };

  const demoBox =
    mode === 'login' && import.meta.env.DEV ? (
      <div className="mt-4 p-3 rounded-lg bg-stone-50 border border-stone-200 text-xs text-stone-600">
        <p className="font-medium text-stone-700 mb-0.5">Demo</p>
        <p>budi@catercase.com · user123</p>
      </div>
    ) : null;

  return (
    <AuthLayout
      variant="customer"
      title={mode === 'login' ? 'Masuk ke akun Anda' : 'Buat akun baru'}
      subtitle="Pesan paket catering dan lacak status pesanan"
      icon={UserCircle}
      demoBox={demoBox}
    >
      <div className="flex p-1 mb-5 bg-stone-100 rounded-lg">
        {(['login', 'register'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => { setMode(m); setError(''); }}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
              mode === m
                ? 'bg-white text-stone-900 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            {m === 'login' ? 'Masuk' : 'Daftar'}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'register' && (
          <>
            <AuthFormField
              label="Nama lengkap"
              value={name}
              onChange={setName}
              placeholder="Nama Anda"
              icon={User}
              accent="customer"
              required
            />
            <AuthFormField
              label="No. telepon"
              type="tel"
              value={phone}
              onChange={(v) => setPhone(v.replace(/[^0-9]/g, ''))}
              placeholder="08123456789"
              icon={Phone}
              accent="customer"
              required
              minLength={10}
            />
          </>
        )}

        <AuthFormField
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="email@contoh.com"
          icon={Mail}
          accent="customer"
          required
        />
        <AuthFormField
          label="Password"
          type={showPassword ? 'text' : 'password'}
          value={password}
          onChange={setPassword}
          placeholder="Min. 6 karakter"
          icon={Lock}
          accent="customer"
          required
          minLength={6}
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
          disabled={loading}
          className="w-full py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Memproses...' : mode === 'login' ? 'Masuk' : 'Daftar & masuk'}
        </button>
      </form>
    </AuthLayout>
  );
}
