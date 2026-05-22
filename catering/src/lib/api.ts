export const API_BASE = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';
export const API_URL = `${API_BASE}/api`;

export function resolveAssetUrl(url?: string | null): string {
  if (!url) return '';
  return url.startsWith('http') || url.startsWith('data:') ? url : `${API_BASE}${url}`;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export type PackageRecord = {
  id: string;
  title: string;
  description: string;
  price: number;
  perPerson: string;
  stock: number;
  image: string;
  createdAt?: string;
  updatedAt?: string;
};

export type PackageDisplay = Omit<PackageRecord, 'price'> & {
  price: string;
};

export function toDisplayPackage(pkg: PackageRecord): PackageDisplay {
  return {
    ...pkg,
    price: formatCurrency(pkg.price),
  };
}
