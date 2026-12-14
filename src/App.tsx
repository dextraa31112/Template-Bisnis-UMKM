import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AddProductForm } from './components/AddProductForm';
import { AdminToolbar } from './components/AdminToolbar';
import { CatalogSummary } from './components/CatalogSummary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { PaymentModal } from './components/PaymentModal';
import { ProductCatalog } from './components/ProductCatalog';
import { PurchaseHistory } from './components/PurchaseHistory';
import {
  CatalogItem,
  DEFAULT_CATALOG_ITEMS,
  DEFAULT_PHOTO_URL,
  DEFAULT_STORE_PROFILE,
  HISTORY_STORAGE_KEY,
  LEGACY_PROFILE_STORAGE_KEYS,
  LEGACY_STORAGE_KEYS,
  PROFILE_STORAGE_KEY,
  PurchaseRecord,
  STORAGE_KEY,
  StoreProfile,
} from './types/catalog';
import { exportStorefrontHtml } from './utils/exportStoreHtml';

function formatTimeNow(): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date());
}

function loadStoreProfile(): StoreProfile {
  try {
    let saved = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!saved) {
      for (const legacyKey of LEGACY_PROFILE_STORAGE_KEYS) {
        const legacySaved = localStorage.getItem(legacyKey);
        if (legacySaved) {
          saved = legacySaved;
          break;
        }
      }
    }
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') {
        const savedPayments = Array.isArray(parsed.payments)
          ? parsed.payments
          : [];
        const mergedPayments = DEFAULT_STORE_PROFILE.payments.map(
          (defaultPayment) => {
            const match = savedPayments.find(
              (p: { key?: string }) => p && p.key === defaultPayment.key
            );
            if (!match) return { ...defaultPayment };
            return {
              key: defaultPayment.key,
              label: String(match.label || defaultPayment.label),
              enabled: Boolean(match.enabled),
              detail: String(match.detail ?? defaultPayment.detail),
              imageDataUrl: match.imageDataUrl
                ? String(match.imageDataUrl)
                : '',
            };
          }
        );

        return {
          name: String(parsed.name ?? DEFAULT_STORE_PROFILE.name),
          description: String(
            parsed.description ?? DEFAULT_STORE_PROFILE.description
          ),
          address: String(parsed.address ?? DEFAULT_STORE_PROFILE.address),
          logoDataUrl: String(parsed.logoDataUrl ?? ''),
          payments: mergedPayments,
        };
      }
    }
  } catch {
    // Fallback to default store profile
  }
  return {
    ...DEFAULT_STORE_PROFILE,
    payments: DEFAULT_STORE_PROFILE.payments.map((p) => ({ ...p })),
  };
}

function loadCatalogItems(): CatalogItem[] {
  try {
    let saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      for (const legacyKey of LEGACY_STORAGE_KEYS) {
        const legacySaved = localStorage.getItem(legacyKey);
        if (legacySaved) {
          saved = legacySaved;
          break;
        }
      }
    }
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => ({
          id: Number(item.id) || Date.now(),
          name: String(item.name || ''),
          category: String(item.category || 'Produk'),
          price: Math.max(0, Number(item.price) || 0),
          stock: Math.max(0, parseInt(String(item.stock), 10) || 0),
          soldToday: Math.max(0, parseInt(String(item.soldToday), 10) || 0),
          photo: String(item.photo || DEFAULT_PHOTO_URL),
          lastPayment: item.lastPayment ? String(item.lastPayment) : undefined,
        }));
      }
    }
  } catch {
    // Fallback to default catalog items if localStorage is unavailable or malformed
  }
  return DEFAULT_CATALOG_ITEMS.map((item) => ({ ...item }));
}

function loadPurchaseHistory(): PurchaseRecord[] {
  try {
    const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.map((row) => ({
          txId: String(row.txId || 'TRX-000000'),
          productName: String(row.productName || 'Produk'),
          category: String(row.category || 'Produk'),
          price: Math.max(0, Number(row.price) || 0),
          method: String(row.method || 'QRIS'),
          time: String(row.time || ''),
          timestamp:
            typeof row.timestamp === 'number' && Number.isFinite(row.timestamp)
              ? row.timestamp
              : Date.now(),
        }));
      }
    }
  } catch {
    // Fallback to empty history
  }
  return [];
}

export default function App() {
  const [profile, setProfile] = useState<StoreProfile>(loadStoreProfile);
  const [items, setItems] = useState<CatalogItem[]>(loadCatalogItems);
  const [purchaseHistory, setPurchaseHistory] =
    useState<PurchaseRecord[]>(loadPurchaseHistory);
  const [pendingSaleItem, setPendingSaleItem] = useState<CatalogItem | null>(
    null
  );
  const [isExporting, setIsExporting] = useState(false);
  const [exportToast, setExportToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors
    }
    const storeName = profile.name.trim() || 'VEDTECH';
    document.title = `${storeName} — Katalog Produk & Stok`;
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(
        HISTORY_STORAGE_KEY,
        JSON.stringify(purchaseHistory)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [purchaseHistory]);

  useEffect(() => {
    if (!exportToast) return;
    const timer = window.setTimeout(() => setExportToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [exportToast]);

  const stats = useMemo(() => {
    const totalCount = items.length;
    const totalStock = items.reduce(
      (sum, i) => sum + (Number(i.stock) || 0),
      0
    );
    const totalRevenueToday = items.reduce(
      (sum, i) => sum + (Number(i.soldToday) || 0) * (Number(i.price) || 0),
      0
    );
    return { totalCount, totalStock, totalRevenueToday };
  }, [items]);

  const enabledPayments = useMemo(
    () => profile.payments.filter((payment) => payment.enabled),
    [profile.payments]
  );

  function handleAddProduct(newItem: Omit<CatalogItem, 'id' | 'soldToday'>) {
    setItems((prev) => [
      {
        ...newItem,
        id: Date.now(),
        soldToday: 0,
      },
      ...prev,
    ]);
  }

  function handleAdjustStock(id: number, delta: number) {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        return { ...item, stock: Math.max(0, item.stock + delta) };
      })
    );
  }

  function handleConfirmSale(itemId: number, paymentLabel: string) {
    const targetItem = items.find(
      (item) => item.id === itemId && item.stock > 0
    );
    if (!targetItem) {
      setPendingSaleItem(null);
      return;
    }

    const shortMethod = paymentLabel.split('(')[0].trim() || paymentLabel;

    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId || item.stock <= 0) return item;
        return {
          ...item,
          stock: item.stock - 1,
          soldToday: (Number(item.soldToday) || 0) + 1,
          lastPayment: shortMethod,
        };
      })
    );

    const nowTs = Date.now();

    setPurchaseHistory((prev) =>
      [
        {
          txId: `TRX-${nowTs.toString().slice(-6)}`,
          productName: targetItem.name,
          category: targetItem.category,
          price: Number(targetItem.price) || 0,
          method: shortMethod,
          time: formatTimeNow(),
          timestamp: nowTs,
        },
        ...prev,
      ].slice(0, 200)
    );

    setPendingSaleItem(null);
  }

  function handleDeleteItem(id: number) {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  function handleResetCatalog() {
    setItems(DEFAULT_CATALOG_ITEMS.map((item) => ({ ...item })));
  }

  function handleResetProfile() {
    setProfile({
      ...DEFAULT_STORE_PROFILE,
      payments: DEFAULT_STORE_PROFILE.payments.map((p) => ({ ...p })),
    });
  }

  function handleClearHistory() {
    setPurchaseHistory([]);
  }

  async function handleExportWeb() {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const filename = await exportStorefrontHtml(
        profile,
        items,
        purchaseHistory
      );
      setExportToast(`Halaman toko bersih ${filename} berhasil diunduh!`);
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      <AdminToolbar
        profile={profile}
        onUpdateProfile={setProfile}
        onResetProfile={handleResetProfile}
        onExportWeb={handleExportWeb}
        isExporting={isExporting}
      />

      <div id="storefront-root" className="flex-1 flex flex-col">
        <Header profile={profile} />

        <main
          id="top"
          className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10"
        >
          <CatalogSummary
            profile={profile}
            totalCount={stats.totalCount}
            totalStock={stats.totalStock}
            totalRevenueToday={stats.totalRevenueToday}
          />

          <AddProductForm
            onAddProduct={handleAddProduct}
            onResetCatalog={handleResetCatalog}
          />

          <ProductCatalog
            items={items}
            onAdjustStock={handleAdjustStock}
            onOpenPayment={(item) => setPendingSaleItem(item)}
            onDeleteItem={handleDeleteItem}
          />

          <PurchaseHistory
            history={purchaseHistory}
            onClearHistory={handleClearHistory}
          />
        </main>

        <Footer profile={profile} />
      </div>

      <PaymentModal
        item={pendingSaleItem}
        enabledPayments={enabledPayments}
        onClose={() => setPendingSaleItem(null)}
        onConfirmSale={handleConfirmSale}
      />

      {exportToast && (
        <div
          id="export-toast"
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 bg-slate-900 text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-lg"
        >
          <CheckCircle2
            className="w-4 h-4 text-emerald-400 shrink-0"
            aria-hidden="true"
          />
          <span>{exportToast}</span>
        </div>
      )}
    </div>
  );
}
