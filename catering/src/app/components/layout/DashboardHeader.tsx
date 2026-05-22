import { LogOut } from 'lucide-react';
import { NotificationBell } from './NotificationBell';

type DashboardHeaderProps = {
  portal: 'admin' | 'customer';
  userName: string;
  onLogout: () => void;
  onNotificationNavigate?: (tab: string) => void;
};

const portalStyles = {
  admin: {
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    accent: 'text-emerald-700',
  },
  customer: {
    badge: 'bg-blue-50 text-blue-800 border-blue-200',
    accent: 'text-blue-700',
  },
};

export function DashboardHeader({
  portal,
  userName,
  onLogout,
  onNotificationNavigate,
}: DashboardHeaderProps) {
  const style = portalStyles[portal];
  const portalLabel = portal === 'admin' ? 'Admin' : 'Pelanggan';

  return (
    <header className="bg-white border-b border-stone-200 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-lg font-semibold text-stone-900 truncate">CaterCase</span>
            <span
              className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded-full border ${style.badge}`}
            >
              {portalLabel}
            </span>
          </div>
          <p className={`text-sm truncate ${style.accent}`}>Halo, {userName}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <NotificationBell portal={portal} onNavigate={onNotificationNavigate} />
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 text-sm font-medium text-stone-700 px-3 py-2 rounded-lg border border-stone-200 hover:bg-stone-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Keluar
          </button>
        </div>
      </div>
    </header>
  );
}
