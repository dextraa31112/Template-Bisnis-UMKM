import { useMemo, useState } from 'react';
import {
  Award,
  Calendar,
  PackageCheck,
  ReceiptText,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import {
  HistoryFilter,
  PurchaseRecord,
  formatRupiah,
} from '../types/catalog';

interface PurchaseHistoryProps {
  history: PurchaseRecord[];
  onClearHistory: () => void;
}

const FILTER_OPTIONS: { key: HistoryFilter; label: string }[] = [
  { key: 'all', label: 'Semua' },
  { key: 'today', label: 'Hari Ini' },
  { key: '7days', label: '7 Hari Ini' },
  { key: 'month', label: 'Bulan Ini' },
];

export function PurchaseHistory({
  history,
  onClearHistory,
}: PurchaseHistoryProps) {
  const [filter, setFilter] = useState<HistoryFilter>('all');

  const filteredHistory = useMemo(() => {
    if (filter === 'all') return history;

    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    ).getTime();

    if (filter === 'today') {
      return history.filter((row) => row.timestamp >= startOfToday);
    }

    if (filter === '7days') {
      const sevenDaysAgo = startOfToday - 6 * 24 * 60 * 60 * 1000;
      return history.filter((row) => row.timestamp >= sevenDaysAgo);
    }

    // 'month'
    const startOfMonth = new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    ).getTime();
    return history.filter((row) => row.timestamp >= startOfMonth);
  }, [history, filter]);

  const analytics = useMemo(() => {
    const totalItemsSold = filteredHistory.length;
    const totalSalesAmount = filteredHistory.reduce(
      (sum, row) => sum + (Number(row.price) || 0),
      0
    );

    const counts = new Map<
      string,
      { name: string; count: number; revenue: number }
    >();
    for (const row of filteredHistory) {
      const key = row.productName;
      const existing = counts.get(key);
      if (existing) {
        existing.count += 1;
        existing.revenue += Number(row.price) || 0;
      } else {
        counts.set(key, {
          name: row.productName,
          count: 1,
          revenue: Number(row.price) || 0,
        });
      }
    }

    let topProduct: { name: string; count: number; revenue: number } | null =
      null;
    for (const entry of counts.values()) {
      if (
        !topProduct ||
        entry.count > topProduct.count ||
        (entry.count === topProduct.count && entry.revenue > topProduct.revenue)
      ) {
        topProduct = entry;
      }
    }

    return { totalItemsSold, totalSalesAmount, topProduct };
  }, [filteredHistory]);

  const latest = filteredHistory[0] ?? null;
  const activeFilterLabel =
    FILTER_OPTIONS.find((opt) => opt.key === filter)?.label ?? 'Semua';

  return (
    <section
      id="riwayat-beli"
      className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-start gap-2.5">
          <ReceiptText
            className="w-5 h-5 text-indigo-600 mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <div>
            <p className="text-xs font-semibold text-indigo-600">
              Transaksi &amp; Rekap Penjualan
            </p>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Riwayat Beli Produk Terakhir
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filter periode riwayat transaksi"
            className="inline-flex flex-wrap items-center p-1 rounded-xl bg-slate-50 border border-slate-200 gap-1"
          >
            <Calendar
              className="w-3.5 h-3.5 text-slate-400 ml-2 mr-0.5 hidden sm:inline shrink-0"
              aria-hidden="true"
            />
            {FILTER_OPTIONS.map((opt) => {
              const isActive = filter === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setFilter(opt.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onClearHistory}
            disabled={history.length === 0}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-45 text-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            Bersihkan Riwayat
          </button>
        </div>
      </div>

      {/* Ringkasan Penjualan Sesuai Filter */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
            <TrendingUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Total Penjualan ({activeFilterLabel})</span>
          </div>
          <p className="text-xl font-extrabold text-emerald-700 tabular-nums font-mono">
            {formatRupiah(analytics.totalSalesAmount)}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
            <PackageCheck
              className="w-3.5 h-3.5 text-indigo-600 shrink-0"
              aria-hidden="true"
            />
            <span>Total Barang Terjual</span>
          </div>
          <p className="text-xl font-extrabold text-slate-900 tabular-nums font-mono">
            {analytics.totalItemsSold}{' '}
            <span className="text-xs font-sans font-semibold text-slate-500">
              unit
            </span>
          </p>
        </div>

        <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-1 min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-medium text-indigo-700">
            <Award className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Paling Sering Terjual</span>
          </div>
          {analytics.topProduct ? (
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-slate-900 truncate">
                {analytics.topProduct.name}
              </p>
              <p className="text-xs font-semibold text-indigo-700 tabular-nums">
                {analytics.topProduct.count}x terjual ·{' '}
                <span className="font-mono">
                  {formatRupiah(analytics.topProduct.revenue)}
                </span>
              </p>
            </div>
          ) : (
            <p className="text-sm font-bold text-slate-400">
              Belum ada data terjual
            </p>
          )}
        </div>
      </div>

      {/* Sorotan Pembelian Terakhir */}
      <div
        id="latest-purchase-highlight"
        className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div className="space-y-0.5 min-w-0">
          <p className="text-xs font-semibold text-emerald-700">
            Pembelian Terakhir ({activeFilterLabel})
          </p>
          {latest ? (
            <>
              <p className="text-sm font-extrabold text-slate-900">
                {latest.productName} ({formatRupiah(latest.price)})
              </p>
              <p className="text-xs text-slate-600">
                Dibayar via <strong>{latest.method}</strong> · {latest.time} ·
                ID:{' '}
                <span className="font-mono text-slate-700">{latest.txId}</span>
              </p>
            </>
          ) : (
            <>
              <p className="text-sm font-extrabold text-slate-900">
                Belum ada transaksi pembelian pada periode ini
              </p>
              <p className="text-xs text-slate-600">
                Klik tombol <strong>Bayar &amp; Jual</strong> pada produk untuk
                mencatat metode bayar (QRIS / Transfer Bank / E-Wallet / Tunai).
              </p>
            </>
          )}
        </div>

        <span className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-emerald-800 border border-emerald-200 self-start sm:self-center shrink-0 whitespace-nowrap">
          {latest ? `Via ${latest.method}` : 'Menunggu Bayar'}
        </span>
      </div>

      {filteredHistory.length === 0 ? (
        <p className="py-4 text-center text-xs text-slate-400">
          Belum ada riwayat pembelian tercatat untuk filter{' '}
          <strong className="text-slate-600">{activeFilterLabel}</strong>.
        </p>
      ) : (
        <div className="divide-y divide-slate-100 text-xs">
          {filteredHistory.map((row, idx) => (
            <div
              key={row.txId + idx}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`px-2 py-0.5 rounded-md text-[11px] font-bold font-mono shrink-0 ${
                    idx === 0
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {idx === 0 ? 'TERAKHIR' : row.txId}
                </span>
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 truncate">
                    {row.productName}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {row.time} · {row.category || 'Produk'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 whitespace-nowrap">
                  {row.method}
                </span>
                <span className="font-extrabold text-emerald-700 font-mono tabular-nums">
                  {formatRupiah(row.price)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
