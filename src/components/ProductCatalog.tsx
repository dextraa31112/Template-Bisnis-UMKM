import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  LayoutGrid,
  List,
  Minus,
  Plus,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  CatalogItem,
  LOW_STOCK_THRESHOLD,
  ViewMode,
  formatRupiah,
} from '../types/catalog';
import { ProductImage } from './ProductImage';

interface ProductCatalogProps {
  items: CatalogItem[];
  onAdjustStock: (id: number, delta: number) => void;
  onOpenPayment: (item: CatalogItem) => void;
  onDeleteItem: (id: number) => void;
}

export function ProductCatalog({
  items,
  onAdjustStock,
  onOpenPayment,
  onDeleteItem,
}: ProductCatalogProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredItems = items.filter(
    (item) =>
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.category.toLowerCase().includes(normalizedQuery)
  );

  function renderStockIndicator(stock: number) {
    if (stock === 0) {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 whitespace-nowrap">
          <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          Habis (0)
        </span>
      );
    }
    if (stock <= LOW_STOCK_THRESHOLD) {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          Stok: {stock}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        Stok: {stock}
      </span>
    );
  }

  return (
    <section id="list-produk" className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
          List Produk &amp; Ketersediaan Stok
        </h2>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:flex-initial min-w-[200px]">
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari produk..."
              aria-label="Cari produk"
              className="w-full pl-8 pr-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div
            role="group"
            aria-label="Mode tampilan katalog"
            className="inline-flex items-center p-1 rounded-xl bg-white border border-slate-200"
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'grid'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              Grid Kartu
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'list'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5" aria-hidden="true" />
              List Baris
            </button>
          </div>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="p-10 rounded-2xl bg-white border border-slate-200 text-center space-y-3">
          <p className="text-sm font-medium text-slate-600">
            Produk belum ditemukan untuk kata kunci tersebut.
          </p>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition-colors"
            >
              Tampilkan Semua Produk
            </button>
          )}
        </div>
      ) : viewMode === 'list' ? (
        <div className="space-y-3">
          {filteredItems.map((item) => {
            const isConfirmDelete = confirmDeleteId === item.id;
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-indigo-300 transition-colors"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <ProductImage
                    src={item.photo}
                    alt={item.name}
                    className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-xs font-medium text-indigo-600">
                      {item.category}
                    </p>
                    <h3 className="font-bold text-sm text-slate-900 truncate">
                      {item.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-emerald-700 tabular-nums font-mono">
                        {formatRupiah(item.price)}
                      </span>
                      <span className="text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-slate-500 tabular-nums">
                        Terjual hari ini: {item.soldToday || 0} unit
                      </span>
                      {item.lastPayment && (
                        <>
                          <span className="text-slate-300" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-slate-500">
                            Via {item.lastPayment.split('(')[0].trim()}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <div className="mr-1">{renderStockIndicator(item.stock)}</div>

                  <button
                    type="button"
                    onClick={() => onAdjustStock(item.id, -1)}
                    disabled={item.stock === 0}
                    aria-label={`Kurangi stok ${item.name}`}
                    className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onAdjustStock(item.id, 1)}
                    aria-label={`Tambah stok ${item.name}`}
                    className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-slate-100 hover:bg-slate-200 text-indigo-700 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    disabled={item.stock === 0}
                    onClick={() => onOpenPayment(item)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      item.stock === 0
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    }`}
                  >
                    Bayar &amp; Jual
                  </button>

                  {isConfirmDelete ? (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteItem(item.id);
                          setConfirmDeleteId(null);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors"
                      >
                        Ya
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      aria-label={`Hapus ${item.name}`}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => {
            const isConfirmDelete = confirmDeleteId === item.id;
            return (
              <article
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between hover:border-indigo-300 transition-colors"
              >
                <div>
                  <div className="aspect-[16/10] bg-slate-100 border-b border-slate-200 overflow-hidden">
                    <ProductImage
                      src={item.photo}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                        {item.category}
                      </span>
                      {renderStockIndicator(item.stock)}
                    </div>

                    <h3 className="font-bold text-base text-slate-900 leading-snug">
                      {item.name}
                    </h3>

                    <div className="flex items-baseline justify-between gap-2 pt-1">
                      <p className="text-base font-extrabold text-emerald-700 tabular-nums font-mono">
                        {formatRupiah(item.price)}
                      </p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        Terjual hari ini:{' '}
                        <strong className="text-slate-800">
                          {item.soldToday || 0}
                        </strong>{' '}
                        unit
                      </p>
                    </div>

                    {item.lastPayment && (
                      <p className="text-[11px] text-slate-500">
                        Transaksi terakhir:{' '}
                        <span className="font-medium text-slate-700">
                          {item.lastPayment.split('(')[0].trim()}
                        </span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="px-5 pb-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onAdjustStock(item.id, -1)}
                      disabled={item.stock === 0}
                      aria-label={`Kurangi stok ${item.name}`}
                      className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 transition-colors"
                    >
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onAdjustStock(item.id, 1)}
                      aria-label={`Tambah stok ${item.name}`}
                      className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-slate-100 hover:bg-slate-200 text-indigo-700 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>

                    {isConfirmDelete ? (
                      <div className="inline-flex items-center gap-1 ml-1">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteItem(item.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2 py-1 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors"
                        >
                          Ya
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        aria-label={`Hapus ${item.name}`}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={item.stock === 0}
                    onClick={() => onOpenPayment(item)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      item.stock === 0
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    }`}
                  >
                    Bayar &amp; Jual
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
