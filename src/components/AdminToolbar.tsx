import { ChangeEvent, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  QrCode,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  PaymentMethodKey,
  StoreProfile,
  getStoreInitials,
} from '../types/catalog';

interface AdminToolbarProps {
  profile: StoreProfile;
  onUpdateProfile: (next: StoreProfile) => void;
  onResetProfile: () => void;
  onExportWeb: () => void;
  isExporting: boolean;
}

export function AdminToolbar({
  profile,
  onUpdateProfile,
  onResetProfile,
  onExportWeb,
  isExporting,
}: AdminToolbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const qrisInputRef = useRef<HTMLInputElement>(null);

  function handleLogoUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      const result = loadEvent.target?.result;
      if (typeof result === 'string') {
        onUpdateProfile({
          ...profile,
          logoDataUrl: result,
        });
      }
    };
    reader.readAsDataURL(file);
  }

  function handleRemoveLogo() {
    onUpdateProfile({
      ...profile,
      logoDataUrl: '',
    });
    if (logoInputRef.current) {
      logoInputRef.current.value = '';
    }
  }

  function handlePaymentToggle(key: PaymentMethodKey, enabled: boolean) {
    onUpdateProfile({
      ...profile,
      payments: profile.payments.map((payment) =>
        payment.key === key ? { ...payment, enabled } : payment
      ),
    });
  }

  function handlePaymentDetailChange(key: PaymentMethodKey, detail: string) {
    onUpdateProfile({
      ...profile,
      payments: profile.payments.map((payment) =>
        payment.key === key ? { ...payment, detail } : payment
      ),
    });
  }

  function handleQrisImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      const result = loadEvent.target?.result;
      if (typeof result === 'string') {
        onUpdateProfile({
          ...profile,
          payments: profile.payments.map((payment) =>
            payment.key === 'qris'
              ? { ...payment, imageDataUrl: result }
              : payment
          ),
        });
      }
    };
    reader.readAsDataURL(file);
  }

  function handleRemoveQrisImage() {
    onUpdateProfile({
      ...profile,
      payments: profile.payments.map((payment) =>
        payment.key === 'qris' ? { ...payment, imageDataUrl: '' } : payment
      ),
    });
    if (qrisInputRef.current) {
      qrisInputRef.current.value = '';
    }
  }

  const initials = getStoreInitials(profile.name);

  return (
    <aside
      id="admin-external-toolbar"
      aria-label="Panel editor template"
      className="bg-slate-900 text-slate-100 border-b border-slate-800"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 font-bold uppercase tracking-wider text-[10px] whitespace-nowrap shrink-0">
            Panel Editor Template
          </span>
          <span className="text-slate-300 hidden sm:inline truncate">
            Atur nama toko, alamat, pembayaran &amp; produk di luar isi web
            sebelum dibagikan ke pembeli.
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls="admin-editor-drawer"
            onClick={() => setIsOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold border border-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {isOpen ? 'Tutup Pengaturan Toko' : 'Buka Pengaturan Toko'}
            </span>
            {isOpen ? (
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onExportWeb}
            disabled={isExporting}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {isExporting
                ? 'Menyiapkan File...'
                : 'Unduh Halaman Toko (.html)'}
            </span>
          </button>
        </div>
      </div>

      {isOpen && (
        <div
          id="admin-editor-drawer"
          className="border-t border-slate-800 bg-slate-900/95"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 md:grid-cols-12 gap-5 text-xs">
            <div className="md:col-span-4 space-y-3">
              <p className="font-display font-bold text-sm text-white">
                1. Identitas &amp; Logo Toko
              </p>

              <div>
                <label
                  htmlFor="cfg-store-name"
                  className="block text-slate-400 mb-1"
                >
                  Nama Toko (Store Name)
                </label>
                <input
                  id="cfg-store-name"
                  type="text"
                  value={profile.name}
                  onChange={(e) =>
                    onUpdateProfile({
                      ...profile,
                      name: e.target.value,
                    })
                  }
                  placeholder="Contoh: Kopi Senja Nusantara"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400"
                />
              </div>

              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl border border-slate-700 bg-slate-800 flex items-center justify-center overflow-hidden shrink-0">
                  {profile.logoDataUrl ? (
                    <img
                      src={profile.logoDataUrl}
                      alt={`Logo ${profile.name || 'Toko'}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="w-full h-full bg-indigo-600 text-white font-display font-extrabold text-xs flex items-center justify-center">
                      {initials}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <label className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold cursor-pointer transition-colors whitespace-nowrap">
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    Upload Logo Toko
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="sr-only"
                    />
                  </label>

                  {profile.logoDataUrl && (
                    <button
                      type="button"
                      onClick={handleRemoveLogo}
                      className="inline-flex items-center gap-1 py-1.5 px-2.5 rounded-lg bg-slate-800 hover:bg-rose-950 hover:text-rose-300 text-slate-300 border border-slate-700 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Hapus
                    </button>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={onResetProfile}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset Profil ke Default
              </button>
            </div>

            <div className="md:col-span-4 space-y-3">
              <p className="font-display font-bold text-sm text-white">
                2. Deskripsi &amp; Alamat Toko
              </p>
              <div>
                <label
                  htmlFor="cfg-store-desc"
                  className="block text-slate-400 mb-1"
                >
                  Deskripsi Singkat Usaha
                </label>
                <textarea
                  id="cfg-store-desc"
                  rows={3}
                  value={profile.description}
                  onChange={(e) =>
                    onUpdateProfile({
                      ...profile,
                      description: e.target.value,
                    })
                  }
                  placeholder="Katalog produk, daftar harga, dan pantauan stok barang jualan."
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder:text-slate-500 leading-relaxed focus:outline-none focus:border-indigo-400 resize-none"
                />
              </div>

              <div>
                <label
                  htmlFor="cfg-store-address"
                  className="block text-slate-400 mb-1"
                >
                  Alamat Toko
                </label>
                <textarea
                  id="cfg-store-address"
                  rows={2}
                  value={profile.address}
                  onChange={(e) =>
                    onUpdateProfile({
                      ...profile,
                      address: e.target.value,
                    })
                  }
                  placeholder="Contoh: Jl. Merdeka No. 12, Kec. Sukajadi, Bandung"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder:text-slate-500 leading-relaxed focus:outline-none focus:border-indigo-400 resize-none"
                />
              </div>
            </div>

            <div className="md:col-span-4 space-y-2.5">
              <p className="font-display font-bold text-sm text-white">
                3. Metode Pembayaran Toko
              </p>

              {profile.payments.map((payment) => (
                <div
                  key={payment.key}
                  className="p-2.5 rounded-xl bg-slate-800 border border-slate-700 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <label className="flex items-center gap-2 font-semibold text-slate-200 cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={payment.enabled}
                        onChange={(e) =>
                          handlePaymentToggle(payment.key, e.target.checked)
                        }
                        className="rounded accent-indigo-500 cursor-pointer"
                      />
                      <span>{payment.label.split('(')[0].trim()}</span>
                    </label>

                    <input
                      type="text"
                      value={payment.detail}
                      disabled={!payment.enabled}
                      onChange={(e) =>
                        handlePaymentDetailChange(payment.key, e.target.value)
                      }
                      aria-label={`Detail ${payment.label}`}
                      placeholder="Keterangan pembayaran"
                      className="w-40 sm:w-44 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-[11px] text-slate-200 placeholder:text-slate-500 disabled:opacity-40 focus:outline-none focus:border-indigo-400"
                    />
                  </div>

                  {payment.key === 'qris' && (
                    <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-700/80">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-9 h-9 rounded-lg border border-slate-700 bg-slate-900 flex items-center justify-center overflow-hidden shrink-0">
                          {payment.imageDataUrl ? (
                            <img
                              src={payment.imageDataUrl}
                              alt="Preview Foto QRIS"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <QrCode
                              className="w-4 h-4 text-slate-500"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        <span className="text-[11px] text-slate-400 truncate">
                          {payment.imageDataUrl
                            ? 'Foto QRIS terpasang'
                            : 'Belum ada foto QRIS'}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <label className="inline-flex items-center gap-1 py-1 px-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap">
                          <Upload className="w-3 h-3" aria-hidden="true" />
                          Upload QRIS
                          <input
                            ref={qrisInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleQrisImageUpload}
                            className="sr-only"
                          />
                        </label>

                        {payment.imageDataUrl && (
                          <button
                            type="button"
                            onClick={handleRemoveQrisImage}
                            aria-label="Hapus foto QRIS"
                            className="p-1.5 rounded-lg bg-slate-900 hover:bg-rose-950 hover:text-rose-300 text-slate-400 border border-slate-700 transition-colors"
                          >
                            <Trash2 className="w-3 h-3" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
