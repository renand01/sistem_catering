import { useState, useEffect } from 'react';
import { Navigate } from 'react-router';
import { LoginPage } from '../components/LoginPage';
import { LoadingScreen } from '../components/ui/LoadingScreen';
import {
  clearAdminSession,
  getAdminToken,
  setAdminSession,
  type AdminUser,
} from '../../lib/adminApi';
import { validateSession } from '../../lib/authSession';

export default function AdminLoginRoute() {
  const [ready, setReady] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const checkSession = async () => {
      const token = getAdminToken();
      if (!token) {
        setReady(true);
        return;
      }

      const session = await validateSession(token);
      if (session?.role === 'admin') {
        setAdminSession(token, session.user as AdminUser);
        setLoggedIn(true);
      } else {
        clearAdminSession();
      }
      setReady(true);
    };
    checkSession();
  }, []);

  if (!ready) return <LoadingScreen />;

  if (loggedIn) {
    return <Navigate to="/admin" replace />;
  }

  return <LoginPage />;
}
