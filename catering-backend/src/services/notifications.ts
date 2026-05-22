import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export type BpmnStage = 'sistem' | 'admin' | 'dapur' | 'pengiriman' | 'pembayaran';

export type NotificationType =
  | 'pesanan_diterima'
  | 'pesanan_baru'
  | 'instruksi_pembayaran'
  | 'bukti_pembayaran'
  | 'konfirmasi_pesanan'
  | 'pesanan_ditolak'
  | 'proses_dapur'
  | 'siap_kirim'
  | 'status_pengiriman'
  | 'pesanan_selesai'
  | 'status_pesanan'
  | 'pembayaran_diverifikasi'
  | 'pembayaran_ditolak';

type CreateNotificationInput = {
  recipientRole: 'admin' | 'customer';
  customerId?: string;
  orderId?: string;
  type: NotificationType;
  stage: BpmnStage;
  title: string;
  message: string;
};

export async function createNotification(input: CreateNotificationInput) {
  return prisma.notification.create({
    data: {
      recipientRole: input.recipientRole,
      customerId: input.customerId ?? null,
      orderId: input.orderId ?? null,
      type: input.type,
      stage: input.stage,
      title: input.title,
      message: input.message,
    },
  });
}

/** BPMN: Simpan Pesanan → Kirim Notif Ke Admin */
export async function notifyAdminNewOrder(params: {
  orderId: string;
  orderCode: string;
  customerName: string;
  packageTitle: string;
  paymentMethod: string;
}) {
  return createNotification({
    recipientRole: 'admin',
    orderId: params.orderId,
    type: 'pesanan_baru',
    stage: 'sistem',
    title: 'Terima Notif Pesanan',
    message: `[Sistem] Pesanan baru ${params.orderCode} dari ${params.customerName} — ${params.packageTitle} (${params.paymentMethod}). Verifikasi data pesanan.`,
  });
}

/** BPMN: Pelanggan — data pesanan diterima sistem */
export async function notifyCustomerOrderReceived(params: {
  customerId: string;
  orderId: string;
  orderCode: string;
}) {
  return createNotification({
    recipientRole: 'customer',
    customerId: params.customerId,
    orderId: params.orderId,
    type: 'pesanan_diterima',
    stage: 'sistem',
    title: 'Pesanan Diterima Sistem',
    message: `Data pesanan ${params.orderCode} telah disimpan. Menunggu verifikasi admin.`,
  });
}

/** BPMN: Instruksi bayar setelah pesanan */
export async function notifyCustomerPaymentInstruction(params: {
  customerId: string;
  orderId: string;
  orderCode: string;
  paymentMethod: string;
  dpAmount?: number | null;
}) {
  const isCod = params.paymentMethod === 'COD';
  const dpText =
    isCod && params.dpAmount
      ? ` Upload bukti DP (30% = Rp ${params.dpAmount.toLocaleString('id-ID')}) lalu lunasi saat pengiriman.`
      : isCod
        ? ' Konfirmasi COD dan upload bukti sesuai instruksi.'
        : ' Upload bukti transfer bank untuk verifikasi admin.';

  return createNotification({
    recipientRole: 'customer',
    customerId: params.customerId,
    orderId: params.orderId,
    type: 'instruksi_pembayaran',
    stage: 'pembayaran',
    title: isCod ? 'Konfirmasi COD & Pembayaran' : 'Upload Bukti Pembayaran',
    message: `Pesanan ${params.orderCode}:${dpText}`,
  });
}

/** BPMN: Admin — bukti pembayaran diupload */
export async function notifyAdminPaymentProof(params: {
  orderId: string;
  orderCode: string;
  customerName: string;
  proofType: string;
}) {
  return createNotification({
    recipientRole: 'admin',
    orderId: params.orderId,
    type: 'bukti_pembayaran',
    stage: 'pembayaran',
    title: 'Bukti Pembayaran Baru',
    message: `${params.customerName} upload bukti ${params.proofType} untuk ${params.orderCode}. Verifikasi pembayaran.`,
  });
}

const STATUS_MAP: Record<
  string,
  { type: NotificationType; stage: BpmnStage; title: string; buildMessage: (code: string) => string }
> = {
  Dikonfirmasi: {
    type: 'konfirmasi_pesanan',
    stage: 'admin',
    title: 'Terima Konfirmasi',
    buildMessage: (code) =>
      `[Admin] Pesanan ${code} dikonfirmasi. Tim dapur akan memproses pesanan Anda.`,
  },
  'Dalam Produksi': {
    type: 'proses_dapur',
    stage: 'dapur',
    title: 'Proses Memasak',
    buildMessage: (code) =>
      `[Tim Dapur] Pesanan ${code}: persiapan bahan & proses memasak sedang berjalan.`,
  },
  'Siap Dikirim': {
    type: 'siap_kirim',
    stage: 'dapur',
    title: 'Packaging & Siap Kirim',
    buildMessage: (code) =>
      `[Tim Dapur] Pesanan ${code} selesai dikemas dan siap untuk pengiriman.`,
  },
  'Dalam Pengiriman': {
    type: 'status_pengiriman',
    stage: 'pengiriman',
    title: 'Status Pengiriman',
    buildMessage: (code) =>
      `[Pengiriman] Pesanan ${code} sedang diantar ke lokasi acara Anda.`,
  },
  Selesai: {
    type: 'pesanan_selesai',
    stage: 'pengiriman',
    title: 'Pesanan Selesai',
    buildMessage: (code) =>
      `[Pengiriman] Pesanan ${code} telah sampai. Terima kasih telah menggunakan CaterCase!`,
  },
  'Menunggu DP': {
    type: 'status_pesanan',
    stage: 'pembayaran',
    title: 'Menunggu DP (COD)',
    buildMessage: (code) => `Pesanan ${code}: silakan lunasi DP sesuai ketentuan COD.`,
  },
  'DP Terbayar': {
    type: 'status_pesanan',
    stage: 'pembayaran',
    title: 'DP Terverifikasi',
    buildMessage: (code) => `DP pesanan ${code} telah diverifikasi admin.`,
  },
  Dibatalkan: {
    type: 'pesanan_ditolak',
    stage: 'admin',
    title: 'Pesanan Tidak Valid',
    buildMessage: (code) =>
      `Pesanan ${code} tidak valid. Admin akan menghubungi Anda — gunakan fitur chat untuk koordinasi.`,
  },
};

export async function notifyCustomerOrderStatus(params: {
  customerId: string;
  orderId: string;
  orderCode: string;
  status: string;
}) {
  const template = STATUS_MAP[params.status];
  if (!template) return null;

  return createNotification({
    recipientRole: 'customer',
    customerId: params.customerId,
    orderId: params.orderId,
    type: template.type,
    stage: template.stage,
    title: template.title,
    message: template.buildMessage(params.orderCode),
  });
}

/** BPMN: Kirim Konfirmasi Ke Pelanggan (aksi eksplisit admin) */
export async function notifyCustomerOrderConfirmed(params: {
  customerId: string;
  orderId: string;
  orderCode: string;
}) {
  return createNotification({
    recipientRole: 'customer',
    customerId: params.customerId,
    orderId: params.orderId,
    type: 'konfirmasi_pesanan',
    stage: 'admin',
    title: 'Terima Konfirmasi',
    message: `Pesanan ${params.orderCode} telah dikonfirmasi admin. Silakan cek status pemesanan atau upload bukti bayar jika diperlukan.`,
  });
}

export async function notifyCustomerPaymentVerified(params: {
  customerId: string;
  orderId: string;
  orderCode: string;
  paymentLabel: string;
}) {
  return createNotification({
    recipientRole: 'customer',
    customerId: params.customerId,
    orderId: params.orderId,
    type: 'pembayaran_diverifikasi',
    stage: 'pembayaran',
    title: 'Pembayaran Diverifikasi',
    message: `${params.paymentLabel} untuk pesanan ${params.orderCode} telah diverifikasi admin.`,
  });
}

export async function notifyCustomerPaymentRejected(params: {
  customerId: string;
  orderId: string;
  orderCode: string;
}) {
  return createNotification({
    recipientRole: 'customer',
    customerId: params.customerId,
    orderId: params.orderId,
    type: 'pembayaran_ditolak',
    stage: 'pembayaran',
    title: 'Pembayaran Ditolak',
    message: `Bukti pembayaran pesanan ${params.orderCode} ditolak. Silakan upload ulang atau hubungi admin via chat.`,
  });
}
