import { CheckCircle2, MapPin } from 'lucide-react';
import {
  StoreProfile,
  formatRupiah,
  getStoreInitials,
} from '../types/catalog';

interface CatalogSummaryProps {
  profile: StoreProfile;
  totalCount: number;
  totalStock: number;
  totalRevenueToday: number;
}

export function CatalogSummary({
  profile,
  totalCount,
  totalStock,
  totalRevenueToday,
}: CatalogSummaryProps) {
  const storeName = profile.name.trim() || 'VEDTECH';
  const storeAddress = profile.address.trim();
  const initials = getStoreInitials(storeName);
  const enabledPayments = profile.payments.filter((payment) => payment.enabled);

  return (
    <section
      id="tentang-toko"
      className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-start gap-4 max-w-2xl">
          <div className="w-16 h-16 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden shrink-0">
            {profile.logoDataUrl ? (
              <img
                src={profile.logoDataUrl}
                alt={`Logo ${storeName}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="w-full h-full bg-indigo-600 text-white font-display font-extrabold text-xl flex items-center justify-center">
                {initials}
              </span>
            )}
          </div>

          <div className="space-y-2 min-w-0">
            <p className="text-xs font-semibold text-indigo-600">
              Katalog Resmi · {storeName}
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight text-balance">
              {storeName}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {profile.description}
            </p>
            {storeAddress && (
              <p className="inline-flex items-start gap-1.5 text-xs sm:text-sm font-medium text-slate-700 pt-0.5">
                <MapPin
                  className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{storeAddress}</span>
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 shrink-0">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-xs font-medium text-slate-500 whitespace-nowrap">
              Total Produk
            </p>
            <p className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1 tabular-nums font-mono">
              {totalCount}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-xs font-medium text-slate-500 whitespace-nowrap">
              Total Stok
            </p>
            <p className="text-xl sm:text-2xl font-extrabold text-indigo-600 mt-1 tabular-nums font-mono">
              {totalStock}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
            <p className="text-xs font-medium text-emerald-700 whitespace-nowrap">
              Terjual Hari Ini
            </p>
            <p className="text-lg sm:text-2xl font-extrabold text-emerald-700 mt-1 tabular-nums font-mono">
              {formatRupiah(totalRevenueToday)}
            </p>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500 mr-1">
          Metode Pembayaran:
        </span>
        {enabledPayments.length === 0 ? (
          <span className="text-xs font-medium text-rose-600">
            Belum ada metode pembayaran aktif
          </span>
        ) : (
          enabledPayments.map((payment) => (
            <span
              key={payment.key}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800"
            >
              <CheckCircle2
                className="w-3.5 h-3.5 text-emerald-600 shrink-0"
                aria-hidden="true"
              />
              <span>{payment.label.split('(')[0].trim()}</span>
              {payment.detail && (
                <span className="text-slate-500 font-normal">
                  · {payment.detail}
                </span>
              )}
            </span>
          ))
        )}
      </div>
    </section>
  );
}
