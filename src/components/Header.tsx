import { StoreProfile, getStoreInitials } from '../types/catalog';

interface HeaderProps {
  profile: StoreProfile;
}

export function Header({ profile }: HeaderProps) {
  const storeName = profile.name.trim() || 'VEDTECH';
  const initials = getStoreInitials(storeName);

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        <a
          href="#top"
          className="flex items-center gap-2.5 font-display font-extrabold text-lg tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-sm"
        >
          <span className="w-9 h-9 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden shrink-0">
            {profile.logoDataUrl ? (
              <img
                src={profile.logoDataUrl}
                alt={`Logo ${storeName}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="w-full h-full bg-indigo-600 text-white font-display font-extrabold text-xs flex items-center justify-center">
                {initials}
              </span>
            )}
          </span>
          <span className="truncate max-w-[160px] sm:max-w-[220px]">
            {storeName}
          </span>
        </a>

        <nav
          aria-label="Navigasi katalog"
          className="hidden sm:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <a
            href="#tentang-toko"
            className="hover:text-indigo-600 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Tentang Toko
          </a>
          <a
            href="#list-produk"
            className="hover:text-indigo-600 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            List Produk
          </a>
          <a
            href="#tambah-produk"
            className="hover:text-indigo-600 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Kelola Stok
          </a>
          <a
            href="#riwayat-beli"
            className="hover:text-indigo-600 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Riwayat Beli
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <a
            href="https://lynk.id/vedtech"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            Kunjungi Katalog
          </a>
        </div>
      </div>
    </header>
  );
}
