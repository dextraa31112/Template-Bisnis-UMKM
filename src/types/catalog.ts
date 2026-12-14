export type PaymentMethodKey = 'qris' | 'bank' | 'ewallet' | 'cod';

export interface PaymentMethodConfig {
  key: PaymentMethodKey;
  label: string;
  enabled: boolean;
  detail: string;
  imageDataUrl?: string;
}

export interface StoreProfile {
  name: string;
  description: string;
  address: string;
  logoDataUrl: string;
  payments: PaymentMethodConfig[];
}

export interface CatalogItem {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  soldToday: number;
  photo: string;
  lastPayment?: string;
}

export interface PurchaseRecord {
  txId: string;
  productName: string;
  category: string;
  price: number;
  method: string;
  time: string;
  timestamp: number;
}

export type HistoryFilter = 'all' | 'today' | '7days' | 'month';

export type ViewMode = 'grid' | 'list';

export const STORAGE_KEY = 'vedtech_light_catalog_v4';
export const LEGACY_STORAGE_KEYS = [
  'vedtech_light_catalog_v3',
  'vedtech_light_catalog_v2',
  'vedtech_light_catalog_v1',
];
export const PROFILE_STORAGE_KEY = 'vedtech_store_profile_v4';
export const LEGACY_PROFILE_STORAGE_KEYS = [
  'vedtech_store_profile_v3',
  'vedtech_store_profile_v1',
];
export const HISTORY_STORAGE_KEY = 'vedtech_purchase_history_v4';
export const LOW_STOCK_THRESHOLD = 5;

export const DEFAULT_PHOTO_URL =
  '/src/assets/images/catalog_template_katalog_1797268100687.jpg';

export const DEFAULT_STORE_PROFILE: StoreProfile = {
  name: 'VEDTECH',
  description:
    'Katalog produk, daftar harga, dan pantauan stok barang jualan yang rapi untuk kebutuhan bisnis maupun UMKM Anda.',
  address: '',
  logoDataUrl: '',
  payments: [
    {
      key: 'qris',
      label: 'QRIS (Scan Semua E-Wallet & M-Banking)',
      enabled: true,
      detail: 'Scan QRIS Semua E-Wallet & Bank',
      imageDataUrl: '',
    },
    {
      key: 'bank',
      label: 'Transfer Bank (BCA / Mandiri / BRI)',
      enabled: true,
      detail: 'BCA / Mandiri / BRI',
    },
    {
      key: 'ewallet',
      label: 'E-Wallet (DANA / OVO / GoPay)',
      enabled: true,
      detail: 'DANA / OVO / GoPay',
    },
    {
      key: 'cod',
      label: 'Tunai / COD (Bayar di Tempat)',
      enabled: true,
      detail: 'Tunai / Bayar di Tempat',
    },
  ],
};

export const DEFAULT_CATALOG_ITEMS: CatalogItem[] = [
  {
    id: 1,
    name: 'Template Web Katalog & Daftar Harga Toko',
    category: 'Template UMKM',
    price: 49000,
    stock: 25,
    soldToday: 0,
    photo: '/src/assets/images/catalog_template_katalog_1797268100687.jpg',
  },
  {
    id: 2,
    name: 'Template Web Stok & Inventaris UMKM',
    category: 'Aplikasi Web',
    price: 75000,
    stock: 14,
    soldToday: 0,
    photo: '/src/assets/images/catalog_template_inventaris_1797268101036.jpg',
  },
  {
    id: 3,
    name: 'Template Web Portofolio & Greeting',
    category: 'Web Digital',
    price: 39000,
    stock: 30,
    soldToday: 0,
    photo: '/src/assets/images/catalog_template_portofolio_1797268101034.jpg',
  },
];

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

export function getStoreInitials(name: string): string {
  const parts = (name || 'VT').trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return (parts[0] || 'VT').slice(0, 2).toUpperCase();
}

export function slugifyStoreName(name: string): string {
  return (
    (name || 'toko')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'toko'
  );
}
