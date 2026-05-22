import { useState, useEffect } from 'react';
import { Navigate } from 'react-router';
import { CustomerLoginPage } from '../components/CustomerLoginPage';
import { LoadingScreen } from '../components/ui/LoadingScreen';
import {
  clearCustomerSession,
  getCustomerToken,
  setCustomerSession,
} from '../../lib/customerApi';
import { validateSession } from '../../lib/authSession';

export default function CustomerLoginRoute() {
  const [ready, setReady] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const checkSession = async () => {
      const token = getCustomerToken();
      if (!token) {
        setReady(true);
        return;
      }

      const session = await validateSession(token);
      if (session?.role === 'customer') {
        setCustomerSession(token, session.user as {
          id: string;
          email: string;
          name: string;
          phone: string;
        });
        setLoggedIn(true);
      } else {
        clearCustomerSession();
      }
      setReady(true);
    };
    checkSession();
  }, []);

  if (!ready) return <LoadingScreen />;

  if (loggedIn) {
    return <Navigate to="/pelanggan" replace />;
  }

  return <CustomerLoginPage />;
}
