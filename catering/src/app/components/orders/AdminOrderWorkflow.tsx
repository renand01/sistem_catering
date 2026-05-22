import { useState } from 'react';
import { adminFetch } from '../../../lib/adminApi';
import { ADMIN_WORKFLOW_ACTIONS } from '../../../lib/orderWorkflow';

type AdminOrderWorkflowProps = {
  orderId: string;
  orderCode: string;
  currentStatus: string;
  onUpdated: (status: string) => void;
};

export function AdminOrderWorkflow({
  orderId,
  orderCode,
  currentStatus,
  onUpdated,
}: AdminOrderWorkflowProps) {
  const [loading, setLoading] = useState<string | null>(null);

  const runAction = async (action: (typeof ADMIN_WORKFLOW_ACTIONS)[number]) => {
    setLoading(action.id);
    try {
      if (action.endpoint === 'confirm') {
        const data = await adminFetch(`/orders/${orderId}/confirm`, { method: 'POST' });
        onUpdated(data.data?.status ?? 'Dikonfirmasi');
      } else if (action.endpoint === 'reject') {
        const data = await adminFetch(`/orders/${orderId}/reject`, { method: 'POST' });
        onUpdated(data.data?.status ?? 'Dibatalkan');
      } else {
        await adminFetch(`/orders/${orderId}`, {
          method: 'PUT',
          body: JSON.stringify({ status: action.status }),
        });
        onUpdated(action.status);
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Gagal memperbarui pesanan');
    } finally {
      setLoading(null);
    }
  };

  const isDisabled = (action: (typeof ADMIN_WORKFLOW_ACTIONS)[number]) => {
    if (currentStatus === 'Dibatalkan' || currentStatus === 'Selesai') return true;
    if (action.id === 'confirm' && currentStatus !== 'Menunggu Konfirmasi') return true;
    if (action.id === 'reject' && currentStatus !== 'Menunggu Konfirmasi') return true;
    if (action.id === 'kitchen' && !['Dikonfirmasi', 'Menunggu DP', 'DP Terbayar'].includes(currentStatus))
      return true;
    if (action.id === 'pack' && currentStatus !== 'Dalam Produksi') return true;
    if (action.id === 'deliver' && currentStatus !== 'Siap Dikirim') return true;
    if (action.id === 'done' && currentStatus !== 'Dalam Pengiriman') return true;
    return currentStatus === action.status;
  };

  return (
    <div className="mt-3 p-3 bg-stone-50 rounded-lg border border-stone-100">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-500 mb-2">
        Aksi BPMN — {orderCode}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {ADMIN_WORKFLOW_ACTIONS.map((action) => {
          const disabled = isDisabled(action) || loading !== null;
          const variantClass =
            action.variant === 'primary'
              ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
              : action.variant === 'danger'
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : action.variant === 'success'
                  ? 'bg-stone-800 hover:bg-stone-900 text-white'
                  : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100';

          return (
            <button
              key={action.id}
              type="button"
              disabled={disabled}
              title={action.bpmnAction}
              onClick={() => runAction(action)}
              className={`text-[11px] font-medium px-2.5 py-1.5 rounded-md disabled:opacity-40 disabled:cursor-not-allowed transition-colors ${variantClass}`}
            >
              {loading === action.id ? '...' : action.shortLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
}
