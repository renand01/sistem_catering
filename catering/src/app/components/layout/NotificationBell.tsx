import { useState, useEffect, useCallback, useRef } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { toast } from 'sonner';
import { adminFetch } from '../../../lib/adminApi';
import { customerFetch } from '../../../lib/customerApi';
import type { NotificationItem } from '../../../lib/notifications';
import {
  BPMN_STAGE_LABELS,
  NOTIFICATION_TYPE_LABELS,
  type BpmnStage,
} from '../../../lib/orderWorkflow';

type NotificationBellProps = {
  portal: 'admin' | 'customer';
  onNavigate?: (tab: string) => void;
};

function formatTime(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const diffMin = Math.floor((now.getTime() - d.getTime()) / 60000);
  if (diffMin < 1) return 'Baru saja';
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} jam lalu`;
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function getStage(item: NotificationItem): BpmnStage {
  if (item.stage && item.stage in BPMN_STAGE_LABELS) {
    return item.stage as BpmnStage;
  }
  return NOTIFICATION_TYPE_LABELS[item.type]?.stage ?? 'sistem';
}

const STAGE_ORDER: BpmnStage[] = ['sistem', 'pembayaran', 'admin', 'dapur', 'pengiriman'];

export function NotificationBell({ portal, onNavigate }: NotificationBellProps) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const prevUnreadRef = useRef(0);
  const initialLoadRef = useRef(true);

  const fetchNotifications = useCallback(async () => {
    try {
      const result =
        portal === 'admin'
          ? await adminFetch('/notifications')
          : await customerFetch('/notifications');
      const newItems: NotificationItem[] = result.data || [];
      const newUnread = result.unreadCount ?? 0;

      if (!initialLoadRef.current && newUnread > prevUnreadRef.current) {
        const latest = newItems.find((n) => !n.read);
        if (latest) {
          toast(latest.title, {
            description: latest.message,
            duration: 5000,
          });
        }
      }
      initialLoadRef.current = false;
      prevUnreadRef.current = newUnread;

      setItems(newItems);
      setUnreadCount(newUnread);
    } catch {
      /* ignore polling errors */
    }
  }, [portal]);

  useEffect(() => {
    fetchNotifications();
    const ms = open ? 8000 : 20000;
    const interval = setInterval(fetchNotifications, ms);
    return () => clearInterval(interval);
  }, [fetchNotifications, open]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const markAllRead = async () => {
    setLoading(true);
    try {
      if (portal === 'admin') {
        await adminFetch('/notifications/read-all', { method: 'PATCH' });
      } else {
        await customerFetch('/notifications/read-all', { method: 'PATCH' });
      }
      setItems((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
      prevUnreadRef.current = 0;
    } finally {
      setLoading(false);
    }
  };

  const markOneRead = async (id: string) => {
    try {
      if (portal === 'admin') {
        await adminFetch(`/notifications/${id}/read`, { method: 'PATCH' });
      } else {
        await customerFetch(`/notifications/${id}/read`, { method: 'PATCH' });
      }
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
      setUnreadCount((c) => {
        const next = Math.max(0, c - 1);
        prevUnreadRef.current = next;
        return next;
      });
    } catch {
      /* ignore */
    }
  };

  const handleItemClick = async (item: NotificationItem) => {
    if (!item.read) await markOneRead(item.id);
    setOpen(false);
    if (portal === 'admin') {
      if (
        item.type === 'pesanan_baru' ||
        item.type === 'pesanan_diterima'
      ) {
        onNavigate?.('orders');
      } else if (item.type === 'bukti_pembayaran') {
        onNavigate?.('payment');
      }
    } else {
      onNavigate?.('orders');
    }
  };

  const grouped = STAGE_ORDER.map((stage) => ({
    stage,
    label: BPMN_STAGE_LABELS[stage],
    items: items.filter((i) => getStage(i) === stage),
  })).filter((g) => g.items.length > 0);

  const markAllClass =
    portal === 'admin'
      ? 'text-emerald-700 hover:underline'
      : 'text-blue-700 hover:underline';

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          if (!open) fetchNotifications();
        }}
        className="relative p-2 rounded-lg border border-stone-200 hover:bg-stone-50 transition-colors"
        aria-label="Notifikasi"
      >
        <Bell className="w-5 h-5 text-stone-600" />
        {unreadCount > 0 && (
          <span
            className={`absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-bold text-white rounded-full animate-pulse ${
              portal === 'admin' ? 'bg-emerald-600' : 'bg-blue-600'
            }`}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-[min(100vw-2rem,380px)] bg-white rounded-xl shadow-lg border border-stone-200 z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-stone-100 bg-stone-50/80">
            <div>
              <h3 className="text-sm font-semibold text-stone-900">Notifikasi</h3>
              <p className="text-[10px] text-stone-500">Alur BPMN — {portal === 'admin' ? 'Admin' : 'Pelanggan'}</p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                disabled={loading}
                className={`inline-flex items-center gap-1 text-xs font-medium ${markAllClass} disabled:opacity-50`}
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Tandai dibaca
              </button>
            )}
          </div>
          <div className="max-h-[min(70vh,420px)] overflow-y-auto">
            {items.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-stone-500">
                Belum ada notifikasi
              </p>
            ) : (
              grouped.map((group) => (
                <div key={group.stage}>
                  <p className="sticky top-0 px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-400 bg-stone-50 border-b border-stone-100">
                    {group.label}
                  </p>
                  {group.items.map((item) => {
                    const meta = NOTIFICATION_TYPE_LABELS[item.type];
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleItemClick(item)}
                        className={`w-full text-left px-4 py-3 border-b border-stone-50 hover:bg-stone-50 transition-colors ${
                          !item.read ? 'bg-amber-50/50' : ''
                        }`}
                      >
                        <div className="flex gap-2 items-start">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-medium text-stone-900 truncate">
                                {item.title}
                              </p>
                              {!item.read && (
                                <span
                                  className={`shrink-0 w-2 h-2 rounded-full ${
                                    portal === 'admin' ? 'bg-emerald-500' : 'bg-blue-500'
                                  }`}
                                />
                              )}
                            </div>
                            {meta && (
                              <p className="text-[10px] text-stone-400 mt-0.5">{meta.label}</p>
                            )}
                            <p className="text-xs text-stone-600 mt-1 line-clamp-2">
                              {item.message}
                            </p>
                            <p className="text-[10px] text-stone-400 mt-1">
                              {formatTime(item.createdAt)}
                              {item.order?.orderId ? ` · ${item.order.orderId}` : ''}
                            </p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
