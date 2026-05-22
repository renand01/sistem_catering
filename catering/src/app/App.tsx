import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { Toaster } from 'sonner';
import AdminGate from './gates/AdminGate';
import CustomerGate from './gates/CustomerGate';
import AdminLoginRoute from './gates/AdminLoginRoute';
import CustomerLoginRoute from './gates/CustomerLoginRoute';

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors closeButton />
      <Routes>
        <Route path="/" element={<Navigate to="/pelanggan/login" replace />} />

        {/* Portal Admin */}
        <Route path="/admin/login" element={<AdminLoginRoute />} />
        <Route path="/admin/*" element={<AdminGate />} />

        {/* Portal Pelanggan */}
        <Route path="/pelanggan/login" element={<CustomerLoginRoute />} />
        <Route path="/pelanggan/*" element={<CustomerGate />} />

        <Route path="*" element={<Navigate to="/pelanggan/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
