import { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import {
  CatalogItem,
  PaymentMethodConfig,
  formatRupiah,
} from '../types/catalog';
import { ProductImage } from './ProductImage';

interface PaymentModalProps {
  item: CatalogItem | null;
  enabledPayments: PaymentMethodConfig[];
  onClose: () => void;
  onConfirmSale: (itemId: number, paymentLabel: string) => void;
}

export function PaymentModal({
  item,
  enabledPayments,
  onClose,
  onConfirmSale,
}: PaymentModalProps) {
  const [selectedKey, setSelectedKey] = useState<string>('');

  useEffect(() => {
    if (item && enabledPayments.length > 0) {
      setSelectedKey(enabledPayments[0].key);
    } else {
      setSelectedKey('');
    }
  }, [item, enabledPayments]);

  useEffect(() => {
    if (!item) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const selectedMethod =
    enabledPayments.find((payment) => payment.key === selectedKey) ??
    enabledPayments[0];

  function handleConfirm() {
    if (!item || !selectedMethod) return;
    onConfirmSale(item.id, selectedMethod.label);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pay-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-slate-200 w-full max-w-md p-6 space-y-5 shadow-xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-start gap-3 min-w-0">
            <ProductImage
              src={item.photo}
              alt={item.name}
              className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-emerald-700">
                Pilih Metode Pembayaran
              </p>
              <h3
                id="pay-modal-title"
                className="font-display text-base sm:text-lg font-extrabold text-slate-900 mt-0.5 leading-snug"
              >
                {item.name}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                <span className="font-bold text-emerald-700 font-mono tabular-nums">
                  {formatRupiah(item.price)}
                </span>{' '}
                · Sisa stok:{' '}
                <strong className="text-slate-800 tabular-nums">
                  {item.stock}
                </strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal pembayaran"
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-2.5">
          {enabledPayments.length === 0 ? (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 leading-relaxed">
              Metode pembayaran belum tersedia saat ini. Aktifkan minimal satu
              metode pada panel pengaturan toko di bagian atas halaman.
            </div>
          ) : (
            enabledPayments.map((payment) => {
              const isSelected = selectedMethod?.key === payment.key;
              return (
                <label
                  key={payment.key}
                  className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-50/40'
                      : 'border-slate-200 hover:border-emerald-300 bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment_method"
                    value={payment.key}
                    checked={isSelected}
                    onChange={() => setSelectedKey(payment.key)}
                    className="mt-0.5 accent-emerald-600 cursor-pointer shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900">
                      {payment.label}
                    </p>
                    {payment.detail && (
                      <p className="text-xs text-slate-500 mt-0.5 break-words">
                        {payment.detail}
                      </p>
                    )}
                  </div>
                </label>
              );
            })
          )}
        </div>

        {selectedMethod?.imageDataUrl && (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-2">
            <p className="text-xs font-semibold text-slate-800">
              Scan Kode QRIS Toko
            </p>
            <img
              src={selectedMethod.imageDataUrl}
              alt="Kode QRIS Toko"
              referrerPolicy="no-referrer"
              className="mx-auto max-h-52 w-auto rounded-xl border border-slate-200 bg-white p-1.5 object-contain"
            />
            {selectedMethod.detail && (
              <p className="text-[11px] text-slate-500">
                {selectedMethod.detail}
              </p>
            )}
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={enabledPayments.length === 0}
            onClick={handleConfirm}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            Konfirmasi Bayar &amp; Potong Stok
          </button>
        </div>
      </div>
    </div>
  );
}
