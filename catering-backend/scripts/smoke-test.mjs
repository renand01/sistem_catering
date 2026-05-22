const BASE = process.env.API_BASE || 'http://localhost:3000/api';

async function req(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, options);
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

function assert(name, cond, detail = '') {
  if (!cond) throw new Error(`${name} failed${detail ? `: ${detail}` : ''}`);
  console.log(`  OK ${name}`);
}

async function main() {
  console.log('Smoke test CaterCase API\n');

  const health = await req('/health');
  assert('health', health.ok && health.data.success);

  const adminLogin = await req('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@catercase.com', password: 'admin123' }),
  });
  assert('admin login', adminLogin.ok && adminLogin.data.token);
  const adminHeaders = { Authorization: `Bearer ${adminLogin.data.token}` };

  const custLogin = await req('/auth/customer/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'budi@catercase.com', password: 'user123' }),
  });
  assert('customer login', custLogin.ok && custLogin.data.token);
  const custHeaders = { Authorization: `Bearer ${custLogin.data.token}` };

  const packages = await req('/packages');
  assert('packages public', packages.ok && Array.isArray(packages.data.data));

  const adminOrders = await req('/orders', { headers: adminHeaders });
  assert('admin orders', adminOrders.ok);

  const adminNotif = await req('/notifications', { headers: adminHeaders });
  assert('admin notifications', adminNotif.ok && 'unreadCount' in adminNotif.data);

  const custProfile = await req('/me', { headers: custHeaders });
  assert('customer profile', custProfile.ok);

  const custOrders = await req('/me/orders', { headers: custHeaders });
  assert('customer orders', custOrders.ok);

  const custNotif = await req('/me/notifications', { headers: custHeaders });
  assert('customer notifications', custNotif.ok);

  const custMsgs = await req('/me/messages', { headers: custHeaders });
  assert('customer messages', custMsgs.ok);

  const adminPayments = await req('/payments', { headers: adminHeaders });
  assert('admin payments', adminPayments.ok);

  const chats = await req('/chats', { headers: adminHeaders });
  assert('admin chats', chats.ok);

  console.log('\nAll smoke tests passed.');
}

main().catch((e) => {
  console.error('\nFAIL', e.message);
  process.exit(1);
});
