/** Alur pesanan sesuai BPMN: Pelanggan → Sistem → Admin → Tim Dapur → Pengiriman */

export type BpmnStage = 'sistem' | 'admin' | 'dapur' | 'pengiriman' | 'pembayaran';

export const BPMN_STAGE_LABELS: Record<BpmnStage, string> = {
  sistem: 'Sistem / Database',
  admin: 'Admin',
  dapur: 'Tim Dapur',
  pengiriman: 'Pengiriman',
  pembayaran: 'Pembayaran',
};

export const ORDER_STATUSES = [
  'Menunggu Konfirmasi',
  'Dikonfirmasi',
  'Menunggu DP',
  'DP Terbayar',
  'Dalam Produksi',
  'Siap Dikirim',
  'Dalam Pengiriman',
  'Selesai',
  'Dibatalkan',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Tahapan yang ditampilkan di timeline pelanggan */
export const CUSTOMER_TIMELINE_STEPS = [
  {
    id: 'form',
    label: 'Isi Form Pesanan',
    bpmnLane: 'Pelanggan',
    matchStatuses: [] as string[],
    alwaysDone: true,
  },
  {
    id: 'sistem',
    label: 'Data Pesanan Disimpan',
    bpmnLane: 'Sistem',
    matchStatuses: ['Menunggu Konfirmasi'],
  },
  {
    id: 'verifikasi',
    label: 'Verifikasi Admin',
    bpmnLane: 'Admin',
    matchStatuses: ['Menunggu Konfirmasi'],
  },
  {
    id: 'konfirmasi',
    label: 'Terima Konfirmasi',
    bpmnLane: 'Admin',
    matchStatuses: [
      'Dikonfirmasi',
      'Menunggu DP',
      'DP Terbayar',
      'Dalam Produksi',
      'Siap Dikirim',
      'Dalam Pengiriman',
      'Selesai',
    ],
  },
  {
    id: 'dapur',
    label: 'Proses Dapur & Packaging',
    bpmnLane: 'Tim Dapur',
    matchStatuses: ['Dalam Produksi', 'Siap Dikirim', 'Dalam Pengiriman', 'Selesai'],
  },
  {
    id: 'pengiriman',
    label: 'Antar ke Lokasi',
    bpmnLane: 'Pengiriman',
    matchStatuses: ['Dalam Pengiriman', 'Selesai'],
  },
  {
    id: 'selesai',
    label: 'Terima Pesanan Catering',
    bpmnLane: 'Pelanggan',
    matchStatuses: ['Selesai'],
  },
] as const;

export function getTimelineStepState(
  stepIndex: number,
  currentStatus: string
): 'done' | 'current' | 'pending' | 'cancelled' {
  if (currentStatus === 'Dibatalkan') {
    if (stepIndex === 0) return 'done';
    if (stepIndex === 1 || stepIndex === 2) return 'done';
    return 'cancelled';
  }

  const step = CUSTOMER_TIMELINE_STEPS[stepIndex];
  if ('alwaysDone' in step && step.alwaysDone) return 'done';

  const statusIndex = ORDER_STATUSES.indexOf(currentStatus as OrderStatus);
  const stepMatches = CUSTOMER_TIMELINE_STEPS.map((s, i) => {
    if ('alwaysDone' in s && s.alwaysDone) return true;
    return s.matchStatuses.some((st) => {
      const stIdx = ORDER_STATUSES.indexOf(st as OrderStatus);
      return stIdx >= 0 && stIdx <= statusIndex;
    });
  });

  if (stepMatches[stepIndex]) {
    const nextStepDone = stepIndex < stepMatches.length - 1 && stepMatches[stepIndex + 1];
    return nextStepDone ? 'done' : 'current';
  }
  return 'pending';
}

/** Aksi cepat admin sesuai BPMN */
export const ADMIN_WORKFLOW_ACTIONS = [
  {
    id: 'confirm',
    label: 'Konfirmasi & Kirim ke Pelanggan',
    shortLabel: 'Konfirmasi',
    status: 'Dikonfirmasi',
    bpmnAction: 'Kirim Konfirmasi Ke Pelanggan',
    variant: 'primary' as const,
    endpoint: 'confirm',
  },
  {
    id: 'reject',
    label: 'Tidak Valid — Hubungi Pelanggan',
    shortLabel: 'Tidak Valid',
    status: 'Dibatalkan',
    bpmnAction: 'Hubungi Pelanggan',
    variant: 'danger' as const,
    endpoint: 'reject',
  },
  {
    id: 'kitchen',
    label: 'Proses Memasak (Tim Dapur)',
    shortLabel: 'Tim Dapur',
    status: 'Dalam Produksi',
    bpmnAction: 'Proses Memasak',
    variant: 'secondary' as const,
    endpoint: 'status',
  },
  {
    id: 'pack',
    label: 'Packaging & Siap Kirim',
    shortLabel: 'Siap Kirim',
    status: 'Siap Dikirim',
    bpmnAction: 'Packaging',
    variant: 'secondary' as const,
    endpoint: 'status',
  },
  {
    id: 'deliver',
    label: 'Antar Pesanan ke Lokasi',
    shortLabel: 'Pengiriman',
    status: 'Dalam Pengiriman',
    bpmnAction: 'Antar Pesanan Ke Lokasi',
    variant: 'secondary' as const,
    endpoint: 'status',
  },
  {
    id: 'done',
    label: 'Pesanan Selesai',
    shortLabel: 'Selesai',
    status: 'Selesai',
    bpmnAction: 'Terima Pesanan Catering',
    variant: 'success' as const,
    endpoint: 'status',
  },
] as const;

export const NOTIFICATION_TYPE_LABELS: Record<string, { label: string; stage: BpmnStage }> = {
  pesanan_diterima: { label: 'Data pesanan disimpan', stage: 'sistem' },
  pesanan_baru: { label: 'Notif pesanan (admin)', stage: 'sistem' },
  instruksi_pembayaran: { label: 'Instruksi pembayaran', stage: 'pembayaran' },
  bukti_pembayaran: { label: 'Upload bukti bayar', stage: 'pembayaran' },
  konfirmasi_pesanan: { label: 'Konfirmasi pesanan', stage: 'admin' },
  pesanan_ditolak: { label: 'Pesanan tidak valid', stage: 'admin' },
  status_pesanan: { label: 'Update status', stage: 'admin' },
  proses_dapur: { label: 'Tim dapur', stage: 'dapur' },
  siap_kirim: { label: 'Siap dikirim', stage: 'dapur' },
  status_pengiriman: { label: 'Status pengiriman', stage: 'pengiriman' },
  pesanan_selesai: { label: 'Pesanan selesai', stage: 'pengiriman' },
  pembayaran_diverifikasi: { label: 'Pembayaran diverifikasi', stage: 'pembayaran' },
  pembayaran_ditolak: { label: 'Pembayaran ditolak', stage: 'pembayaran' },
};
