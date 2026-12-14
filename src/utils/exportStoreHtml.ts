import {
  CatalogItem,
  DEFAULT_CATALOG_ITEMS,
  DEFAULT_PHOTO_URL,
  LOW_STOCK_THRESHOLD,
  PurchaseRecord,
  StoreProfile,
  getStoreInitials,
  slugifyStoreName,
} from '../types/catalog';

function escapeHtml(text: string): string {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonForScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

async function toInlineDataUrl(url: string): Promise<string> {
  if (!url || url.startsWith('data:')) {
    return url;
  }
  try {
    const response = await fetch(url);
    if (!response.ok) return url;
    const blob = await response.blob();
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(typeof reader.result === 'string' ? reader.result : url);
      };
      reader.onerror = () => resolve(url);
      reader.readAsDataURL(blob);
    });
  } catch {
    return url;
  }
}

async function extractCompiledCss(): Promise<string> {
  const chunks: string[] = [];
  const sheets = Array.from(document.styleSheets);

  for (const sheet of sheets) {
    try {
      const rules = Array.from(sheet.cssRules || []);
      if (rules.length > 0) {
        chunks.push(rules.map((r) => r.cssText).join('\n'));
        continue;
      }
    } catch {
      // Cross-origin stylesheet (e.g., Google Fonts) cannot expose cssRules
    }

    if (sheet.href && sheet.href.startsWith(window.location.origin)) {
      try {
        const res = await fetch(sheet.href);
        if (res.ok) {
          chunks.push(await res.text());
        }
      } catch {
        // Ignore fetch errors
      }
    }
  }

  return chunks.join('\n').replace(/<\/style>/gi, '<\\/style>');
}

export async function exportStorefrontHtml(
  profile: StoreProfile,
  items: CatalogItem[],
  history: PurchaseRecord[] = []
): Promise<string> {
  const [compiledCss, resolvedLogo, resolvedDefaultPhoto] = await Promise.all([
    extractCompiledCss(),
    profile.logoDataUrl ? toInlineDataUrl(profile.logoDataUrl) : Promise.resolve(''),
    toInlineDataUrl(DEFAULT_PHOTO_URL),
  ]);

  const resolvedPayments = await Promise.all(
    profile.payments.map(async (payment) => ({
      ...payment,
      imageDataUrl: payment.imageDataUrl
        ? await toInlineDataUrl(payment.imageDataUrl)
        : '',
    }))
  );

  const resolvedItems = await Promise.all(
    items.map(async (item) => ({
      ...item,
      photo: await toInlineDataUrl(item.photo),
    }))
  );

  const resolvedDefaultItems = await Promise.all(
    DEFAULT_CATALOG_ITEMS.map(async (item) => ({
      ...item,
      photo: await toInlineDataUrl(item.photo),
    }))
  );

  const exportProfile: StoreProfile = {
    ...profile,
    name: profile.name.trim() || 'VEDTECH',
    address: profile.address.trim(),
    logoDataUrl: resolvedLogo,
    payments: resolvedPayments,
  };

  const storeName = escapeHtml(exportProfile.name);
  const storeDescription = escapeHtml(exportProfile.description || '');
  const storeAddress = escapeHtml(exportProfile.address || '');
  const initials = escapeHtml(getStoreInitials(exportProfile.name));
  const slug = slugifyStoreName(exportProfile.name);
  const filename = `${slug}-index.html`;

  const svgMapPin =
    '<svg class="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>';
  const svgMapPinSmall =
    '<svg class="w-3.5 h-3.5 text-indigo-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>';

  const html = `<!doctype html>
<html lang="id" class="scroll-smooth">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${storeName} — Katalog Produk &amp; Stok</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@700;800&display=swap" rel="stylesheet" />
  ${
    compiledCss
      ? `<style>${compiledCss}</style>`
      : `<script src="https://cdn.tailwindcss.com"><\/script><style>body{font-family:'DM Sans',sans-serif;}h1,h2,h3,.font-display{font-family:'Plus Jakarta Sans',sans-serif;}.font-mono{font-family:'JetBrains Mono',monospace;}</style>`
  }
</head>
<body class="bg-slate-50 text-slate-800 antialiased selection:bg-indigo-100 selection:text-indigo-900">
  <div class="min-h-screen flex flex-col bg-slate-50 text-slate-800">
    <header class="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        <a href="#top" class="flex items-center gap-2.5 font-display font-extrabold text-lg tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-sm">
          <span class="w-9 h-9 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden shrink-0">
            ${
              exportProfile.logoDataUrl
                ? `<img src="${escapeHtml(exportProfile.logoDataUrl)}" alt="Logo ${storeName}" referrerPolicy="no-referrer" class="w-full h-full object-cover" />`
                : `<span class="w-full h-full bg-indigo-600 text-white font-display font-extrabold text-xs flex items-center justify-center">${initials}</span>`
            }
          </span>
          <span class="truncate max-w-[160px] sm:max-w-[220px]">${storeName}</span>
        </a>

        <nav aria-label="Navigasi katalog" class="hidden sm:flex items-center gap-6 text-sm font-medium text-slate-600">
          <a href="#tentang-toko" class="hover:text-indigo-600 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">Tentang Toko</a>
          <a href="#list-produk" class="hover:text-indigo-600 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">List Produk</a>
          <a href="#tambah-produk" class="hover:text-indigo-600 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">Kelola Stok</a>
          <a href="#riwayat-beli" class="hover:text-indigo-600 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">Riwayat Beli</a>
        </nav>

        <div class="flex items-center shrink-0">
          <a href="https://lynk.id/vedtech" target="_blank" rel="noopener noreferrer" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
            Kunjungi Katalog
          </a>
        </div>
      </div>
    </header>

    <main id="top" class="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <!-- Banner Identitas Toko -->
      <section id="tentang-toko" class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div class="flex items-start gap-4 max-w-2xl">
            <div class="w-16 h-16 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden shrink-0">
              ${
                exportProfile.logoDataUrl
                  ? `<img src="${escapeHtml(exportProfile.logoDataUrl)}" alt="Logo ${storeName}" referrerPolicy="no-referrer" class="w-full h-full object-cover" />`
                  : `<span class="w-full h-full bg-indigo-600 text-white font-display font-extrabold text-xl flex items-center justify-center">${initials}</span>`
              }
            </div>

            <div class="space-y-2 min-w-0">
              <p class="text-xs font-semibold text-indigo-600">Katalog Resmi · ${storeName}</p>
              <h1 class="font-display text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight text-balance">${storeName}</h1>
              <p class="text-sm sm:text-base text-slate-600 leading-relaxed">${storeDescription}</p>
              ${
                storeAddress
                  ? `<p class="inline-flex items-start gap-1.5 text-xs sm:text-sm font-medium text-slate-700 pt-0.5">${svgMapPin}<span>${storeAddress}</span></p>`
                  : ''
              }
            </div>
          </div>

          <div class="grid grid-cols-3 gap-3 shrink-0">
            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <p class="text-xs font-medium text-slate-500 whitespace-nowrap">Total Produk</p>
              <p id="stat-count" class="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1 tabular-nums font-mono">0</p>
            </div>
            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <p class="text-xs font-medium text-slate-500 whitespace-nowrap">Total Stok</p>
              <p id="stat-stock" class="text-xl sm:text-2xl font-extrabold text-indigo-600 mt-1 tabular-nums font-mono">0</p>
            </div>
            <div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
              <p class="text-xs font-medium text-emerald-700 whitespace-nowrap">Terjual Hari Ini</p>
              <p id="stat-revenue" class="text-lg sm:text-2xl font-extrabold text-emerald-700 mt-1 tabular-nums font-mono">Rp 0</p>
            </div>
          </div>
        </div>

        <div class="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2">
          <span class="text-xs font-semibold text-slate-500 mr-1">Metode Pembayaran:</span>
          <div id="active-payments" class="flex flex-wrap items-center gap-2"></div>
        </div>
      </section>

      <!-- Tambah Produk -->
      <section id="tambah-produk" class="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 class="font-display text-lg font-bold text-slate-900">Tambah Produk ke List Jualan</h2>
            <p class="text-xs text-slate-500 mt-0.5">Isi nama produk, upload gambar, atur harga jual, dan jumlah stok.</p>
          </div>
          <button id="btn-reset-catalog" type="button" class="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors whitespace-nowrap shrink-0">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
            Reset Contoh Katalog
          </button>
        </div>

        <form id="add-product-form" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-sm">
          <input id="p-name" type="text" required placeholder="Nama produk / template" aria-label="Nama produk atau template" class="lg:col-span-2 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500" />
          <input id="p-category" type="text" required placeholder="Kategori (cth: Katalog / Minuman)" aria-label="Kategori produk" class="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500" />
          <input id="p-price" type="number" min="0" required placeholder="Harga jual (Rp)" aria-label="Harga jual dalam Rupiah" class="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 tabular-nums focus:outline-none focus:border-indigo-500" />
          <input id="p-stock" type="number" min="0" required placeholder="Jumlah stok" aria-label="Jumlah stok awal" class="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 tabular-nums focus:outline-none focus:border-indigo-500" />
          <button type="submit" class="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
            Tambah ke List
          </button>

          <div class="sm:col-span-2 lg:col-span-6 flex flex-wrap items-center gap-4 pt-1">
            <img id="p-preview" src="${escapeHtml(resolvedDefaultPhoto)}" alt="Preview Produk" class="w-12 h-12 rounded-xl object-cover border border-slate-200 bg-slate-100 shrink-0" />
            <div class="flex flex-wrap items-center gap-2.5 text-xs text-slate-600">
              <span class="font-medium text-slate-700">Gambar Produk:</span>
              <label class="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold cursor-pointer transition-colors whitespace-nowrap">
                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
                Pilih Gambar
                <input id="p-photo-file" type="file" accept="image/*" class="sr-only" />
              </label>
              <span id="p-photo-name" class="text-slate-400 truncate max-w-[220px]">Menggunakan gambar bawaan</span>
            </div>
          </div>
        </form>
      </section>

      <!-- List Produk -->
      <section id="list-produk" class="space-y-5">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 class="font-display text-xl sm:text-2xl font-extrabold text-slate-900">List Produk &amp; Ketersediaan Stok</h2>
          <div class="flex flex-wrap items-center gap-2.5">
            <div class="relative flex-1 sm:flex-initial min-w-[200px]">
              <svg class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              <input id="search-input" type="text" placeholder="Cari produk..." aria-label="Cari produk" class="w-full pl-8 pr-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500" />
            </div>

            <div role="group" aria-label="Mode tampilan katalog" class="inline-flex items-center p-1 rounded-xl bg-white border border-slate-200">
              <button id="btn-grid" type="button" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 bg-indigo-600 text-white">
                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>
                Grid Kartu
              </button>
              <button id="btn-list" type="button" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 text-slate-600 hover:text-slate-900">
                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/></svg>
                List Baris
              </button>
            </div>
          </div>
        </div>

        <div id="catalog-container"></div>
      </section>

      <!-- Riwayat Beli Produk Terakhir -->
      <section id="riwayat-beli" class="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div class="flex items-start gap-2.5">
            <svg class="w-5 h-5 text-indigo-600 mt-0.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M14 8H8"/><path d="M16 12H8"/><path d="M13 16H8"/></svg>
            <div>
              <p class="text-xs font-semibold text-indigo-600">Transaksi &amp; Rekap Penjualan</p>
              <h2 class="font-display text-lg font-bold text-slate-900">Riwayat Beli Produk Terakhir</h2>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <div id="history-filter-group" role="group" aria-label="Filter periode riwayat transaksi" class="inline-flex flex-wrap items-center p-1 rounded-xl bg-slate-50 border border-slate-200 gap-1">
              <button type="button" data-filter="all" class="history-filter-btn px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 bg-indigo-600 text-white">Semua</button>
              <button type="button" data-filter="today" class="history-filter-btn px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 text-slate-600 hover:text-slate-900">Hari Ini</button>
              <button type="button" data-filter="7days" class="history-filter-btn px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 text-slate-600 hover:text-slate-900">7 Hari Ini</button>
              <button type="button" data-filter="month" class="history-filter-btn px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 text-slate-600 hover:text-slate-900">Bulan Ini</button>
            </div>
            <button id="btn-clear-history" type="button" class="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-45 text-slate-700 transition-colors whitespace-nowrap shrink-0">
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
              Bersihkan Riwayat
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
            <div class="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <span>Total Penjualan (<span id="recap-filter-label">Semua</span>)</span>
            </div>
            <p id="recap-total-sales" class="text-xl font-extrabold text-emerald-700 tabular-nums font-mono">Rp 0</p>
          </div>
          <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <div class="flex items-center gap-1.5 text-xs font-medium text-slate-600">
              <span>Total Barang Terjual</span>
            </div>
            <p class="text-xl font-extrabold text-slate-900 tabular-nums font-mono"><span id="recap-total-items">0</span> <span class="text-xs font-sans font-semibold text-slate-500">unit</span></p>
          </div>
          <div class="p-4 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-1 min-w-0">
            <div class="flex items-center gap-1.5 text-xs font-medium text-indigo-700">
              <span>Paling Sering Terjual</span>
            </div>
            <div id="recap-top-product" class="min-w-0">
              <p class="text-sm font-bold text-slate-400">Belum ada data terjual</p>
            </div>
          </div>
        </div>

        <div id="latest-purchase-highlight" class="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="space-y-0.5 min-w-0">
            <p class="text-xs font-semibold text-emerald-700">Pembelian Terakhir (<span id="last-buy-filter-label">Semua</span>)</p>
            <p id="last-buy-title" class="text-sm font-extrabold text-slate-900">Belum ada transaksi pembelian</p>
            <p id="last-buy-meta" class="text-xs text-slate-600"></p>
          </div>
          <span id="last-buy-method-badge" class="px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-emerald-800 border border-emerald-200 self-start sm:self-center shrink-0 whitespace-nowrap">
            Menunggu Bayar
          </span>
        </div>

        <div id="purchase-history-list"></div>
      </section>
    </main>

    <footer id="kontak" class="bg-white border-t border-slate-200 mt-12 py-7">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
        <div class="flex flex-wrap items-center justify-center sm:justify-start gap-x-2.5 gap-y-1">
          <strong class="text-slate-900">${storeName}</strong>
          ${
            storeAddress
              ? `<span aria-hidden="true">·</span><span class="inline-flex items-center gap-1 text-slate-600">${svgMapPinSmall}<span>${storeAddress}</span></span>`
              : ''
          }
          <span aria-hidden="true">·</span>
          <a href="mailto:deztrabrilliantpratama1@gmail.com" class="hover:text-indigo-600 transition-colors">deztrabrilliantpratama1@gmail.com</a>
        </div>

        <div class="flex items-center gap-5 shrink-0">
          <a href="https://www.instagram.com/vedtechid?gwpx=MWdlcDdvMXNwbDRjcg==" target="_blank" rel="noopener noreferrer" class="hover:text-indigo-600 font-medium transition-colors whitespace-nowrap">@vedtechid</a>
          <a href="https://lynk.id/vedtech" target="_blank" rel="noopener noreferrer" class="text-emerald-700 hover:underline font-semibold whitespace-nowrap">lynk.id/vedtech</a>
        </div>
      </div>
    </footer>
  </div>

  <!-- Modal Pembayaran -->
  <div id="pay-modal" role="dialog" aria-modal="true" aria-labelledby="modal-product-name" class="hidden fixed inset-0 z-50 items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
    <div id="pay-modal-card" class="bg-white rounded-2xl border border-slate-200 w-full max-w-md p-6 space-y-5 shadow-xl max-h-[90vh] overflow-y-auto">
      <div class="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div class="flex items-start gap-3 min-w-0">
          <img id="modal-product-img" src="" alt="" class="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0" />
          <div class="min-w-0">
            <p class="text-xs font-semibold text-emerald-700">Pilih Metode Pembayaran</p>
            <h3 id="modal-product-name" class="font-display text-base sm:text-lg font-extrabold text-slate-900 mt-0.5 leading-snug"></h3>
            <p id="modal-product-price" class="text-xs text-slate-500 mt-1"></p>
          </div>
        </div>
        <button id="close-modal-btn" type="button" aria-label="Tutup modal pembayaran" class="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors shrink-0">
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>

      <div id="modal-payment-options" class="space-y-2.5"></div>

      <div id="modal-qris-preview" class="hidden p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-2">
        <p class="text-xs font-semibold text-slate-800">Scan Kode QRIS Toko</p>
        <img id="modal-qris-img" src="" alt="Kode QRIS Toko" class="mx-auto max-h-52 w-auto rounded-xl border border-slate-200 bg-white p-1.5 object-contain" />
        <p id="modal-qris-detail" class="text-[11px] text-slate-500"></p>
      </div>

      <div class="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
        <button id="cancel-pay-btn" type="button" class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap">Batal</button>
        <button id="confirm-pay-btn" type="button" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold transition-colors whitespace-nowrap">
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
          Konfirmasi Bayar &amp; Potong Stok
        </button>
      </div>
    </div>
  </div>

  <script>
    const STORE_PROFILE = ${safeJsonForScript(exportProfile)};
    const DEFAULT_ITEMS = ${safeJsonForScript(resolvedDefaultItems)};
    const DEFAULT_PHOTO = ${safeJsonForScript(resolvedDefaultPhoto)};
    const LOW_STOCK = ${LOW_STOCK_THRESHOLD};
    let catalogItems = ${safeJsonForScript(resolvedItems)};
    let purchaseHistory = ${safeJsonForScript(history)};
    let historyFilter = 'all';
    let viewMode = 'grid';
    let pendingItemId = null;
    let confirmDeleteId = null;
    let draftPhoto = DEFAULT_PHOTO;

    const SVG_CHECK = '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>';
    const SVG_CHECK_EMERALD = '<svg class="w-3.5 h-3.5 text-emerald-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>';
    const SVG_ALERT = '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>';
    const SVG_XCIRCLE = '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>';
    const SVG_MINUS = '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/></svg>';
    const SVG_PLUS = '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg>';
    const SVG_TRASH = '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>';

    function rupiah(num) {
      return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(num) || 0);
    }
    function esc(s) {
      return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    function formatTimeNow() {
      return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }).format(new Date());
    }

    function renderPaymentsSummary() {
      const el = document.getElementById('active-payments');
      const enabled = (STORE_PROFILE.payments || []).filter(p => p.enabled);
      if (!enabled.length) {
        el.innerHTML = '<span class="text-xs font-medium text-rose-600">Belum ada metode pembayaran aktif</span>';
        return;
      }
      el.innerHTML = enabled.map(p =>
        '<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800">' +
          SVG_CHECK_EMERALD +
          '<span>' + esc(p.label.split('(')[0].trim()) + '</span>' +
          (p.detail ? '<span class="text-slate-500 font-normal">· ' + esc(p.detail) + '</span>' : '') +
        '</span>'
      ).join('');
    }

    function renderStats() {
      document.getElementById('stat-count').textContent = catalogItems.length;
      document.getElementById('stat-stock').textContent = catalogItems.reduce((s, i) => s + (Number(i.stock) || 0), 0);
      const rev = catalogItems.reduce((s, i) => s + (Number(i.soldToday) || 0) * (Number(i.price) || 0), 0);
      document.getElementById('stat-revenue').textContent = rupiah(rev);
    }

    const FILTER_LABELS = { all: 'Semua', today: 'Hari Ini', '7days': '7 Hari Ini', month: 'Bulan Ini' };

    function getFilteredHistory() {
      if (historyFilter === 'all') return purchaseHistory;
      const now = new Date();
      const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      if (historyFilter === 'today') {
        return purchaseHistory.filter(r => (Number(r.timestamp) || 0) >= startOfToday);
      }
      if (historyFilter === '7days') {
        const sevenDaysAgo = startOfToday - 6 * 24 * 60 * 60 * 1000;
        return purchaseHistory.filter(r => (Number(r.timestamp) || 0) >= sevenDaysAgo);
      }
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
      return purchaseHistory.filter(r => (Number(r.timestamp) || 0) >= startOfMonth);
    }

    function renderPurchaseHistory() {
      const titleEl = document.getElementById('last-buy-title');
      const metaEl = document.getElementById('last-buy-meta');
      const badgeEl = document.getElementById('last-buy-method-badge');
      const listEl = document.getElementById('purchase-history-list');
      const clearBtn = document.getElementById('btn-clear-history');
      const labelText = FILTER_LABELS[historyFilter] || 'Semua';

      document.getElementById('recap-filter-label').textContent = labelText;
      document.getElementById('last-buy-filter-label').textContent = labelText;

      const filtered = getFilteredHistory();
      const totalSales = filtered.reduce((s, r) => s + (Number(r.price) || 0), 0);
      document.getElementById('recap-total-sales').textContent = rupiah(totalSales);
      document.getElementById('recap-total-items').textContent = filtered.length;

      const counts = {};
      filtered.forEach(r => {
        const key = r.productName;
        if (!counts[key]) counts[key] = { name: key, count: 0, revenue: 0 };
        counts[key].count += 1;
        counts[key].revenue += Number(r.price) || 0;
      });
      let topProd = null;
      Object.keys(counts).forEach(k => {
        const entry = counts[k];
        if (!topProd || entry.count > topProd.count || (entry.count === topProd.count && entry.revenue > topProd.revenue)) {
          topProd = entry;
        }
      });
      const topEl = document.getElementById('recap-top-product');
      if (topProd) {
        topEl.innerHTML =
          '<p class="text-sm font-extrabold text-slate-900 truncate">' + esc(topProd.name) + '</p>' +
          '<p class="text-xs font-semibold text-indigo-700 tabular-nums">' + topProd.count + 'x terjual · <span class="font-mono">' + rupiah(topProd.revenue) + '</span></p>';
      } else {
        topEl.innerHTML = '<p class="text-sm font-bold text-slate-400">Belum ada data terjual</p>';
      }

      clearBtn.disabled = !purchaseHistory || !purchaseHistory.length;

      if (!filtered.length) {
        titleEl.textContent = 'Belum ada transaksi pembelian pada periode ini';
        metaEl.innerHTML = 'Klik tombol <strong>Bayar &amp; Jual</strong> pada produk untuk mencatat metode bayar (QRIS / Transfer Bank / E-Wallet / Tunai).';
        badgeEl.textContent = 'Menunggu Bayar';
        listEl.innerHTML = '<p class="py-4 text-center text-xs text-slate-400">Belum ada riwayat pembelian tercatat untuk filter <strong>' + esc(labelText) + '</strong>.</p>';
        return;
      }

      const latest = filtered[0];
      titleEl.textContent = latest.productName + ' (' + rupiah(latest.price) + ')';
      metaEl.innerHTML = 'Dibayar via <strong>' + esc(latest.method) + '</strong> · ' + esc(latest.time) + ' · ID: <span class="font-mono text-slate-700">' + esc(latest.txId) + '</span>';
      badgeEl.textContent = 'Via ' + latest.method;

      listEl.innerHTML = '<div class="divide-y divide-slate-100 text-xs">' + filtered.map((row, idx) =>
        '<div class="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">' +
          '<div class="flex items-center gap-2.5 min-w-0">' +
            '<span class="px-2 py-0.5 rounded-md text-[11px] font-bold font-mono shrink-0 ' + (idx === 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600') + '">' +
              (idx === 0 ? 'TERAKHIR' : esc(row.txId)) +
            '</span>' +
            '<div class="min-w-0">' +
              '<p class="font-bold text-slate-900 truncate">' + esc(row.productName) + '</p>' +
              '<p class="text-[11px] text-slate-500">' + esc(row.time) + ' · ' + esc(row.category || 'Produk') + '</p>' +
            '</div>' +
          '</div>' +
          '<div class="flex items-center gap-3 shrink-0">' +
            '<span class="px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 whitespace-nowrap">' + esc(row.method) + '</span>' +
            '<span class="font-extrabold text-emerald-700 font-mono tabular-nums">' + rupiah(row.price) + '</span>' +
          '</div>' +
        '</div>'
      ).join('') + '</div>';
    }

    function stockIndicator(stock) {
      if (stock === 0) {
        return '<span class="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 whitespace-nowrap">' + SVG_XCIRCLE + 'Habis (0)</span>';
      }
      if (stock <= LOW_STOCK) {
        return '<span class="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 whitespace-nowrap">' + SVG_ALERT + 'Stok: ' + stock + '</span>';
      }
      return '<span class="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 whitespace-nowrap">' + SVG_CHECK + 'Stok: ' + stock + '</span>';
    }

    window.adjustStock = function(id, delta) {
      catalogItems = catalogItems.map(i => i.id === id ? { ...i, stock: Math.max(0, i.stock + delta) } : i);
      renderStats();
      renderCatalog();
    };

    window.askDelete = function(id) {
      confirmDeleteId = id;
      renderCatalog();
    };

    window.cancelDelete = function() {
      confirmDeleteId = null;
      renderCatalog();
    };

    window.confirmDelete = function(id) {
      catalogItems = catalogItems.filter(i => i.id !== id);
      confirmDeleteId = null;
      renderStats();
      renderCatalog();
    };

    window.clearSearch = function() {
      document.getElementById('search-input').value = '';
      renderCatalog();
    };

    function renderCatalog() {
      const container = document.getElementById('catalog-container');
      const q = (document.getElementById('search-input').value || '').trim().toLowerCase();
      const filtered = catalogItems.filter(i => i.name.toLowerCase().includes(q) || i.category.toLowerCase().includes(q));

      if (!filtered.length) {
        container.innerHTML =
          '<div class="p-10 rounded-2xl bg-white border border-slate-200 text-center space-y-3">' +
            '<p class="text-sm font-medium text-slate-600">Produk belum ditemukan untuk kata kunci tersebut.</p>' +
            (q ? '<button type="button" onclick="clearSearch()" class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition-colors">Tampilkan Semua Produk</button>' : '') +
          '</div>';
        return;
      }

      if (viewMode === 'list') {
        container.innerHTML = '<div class="space-y-3">' + filtered.map(item => {
          const isConfirm = confirmDeleteId === item.id;
          const delHtml = isConfirm
            ? '<div class="inline-flex items-center gap-1.5">' +
                '<button type="button" onclick="confirmDelete(' + item.id + ')" class="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors">Ya</button>' +
                '<button type="button" onclick="cancelDelete()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors">Batal</button>' +
              '</div>'
            : '<button type="button" onclick="askDelete(' + item.id + ')" aria-label="Hapus ' + esc(item.name) + '" class="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors">' + SVG_TRASH + '</button>';

          return '<div class="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-indigo-300 transition-colors">' +
            '<div class="flex items-center gap-4 min-w-0">' +
              '<img src="' + esc(item.photo) + '" alt="' + esc(item.name) + '" class="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0" />' +
              '<div class="min-w-0 space-y-0.5">' +
                '<p class="text-xs font-medium text-indigo-600">' + esc(item.category) + '</p>' +
                '<h3 class="font-bold text-sm text-slate-900 truncate">' + esc(item.name) + '</h3>' +
                '<div class="flex flex-wrap items-center gap-2 text-xs">' +
                  '<span class="font-bold text-emerald-700 tabular-nums font-mono">' + rupiah(item.price) + '</span>' +
                  '<span class="text-slate-300" aria-hidden="true">·</span>' +
                  '<span class="text-slate-500 tabular-nums">Terjual hari ini: ' + (item.soldToday || 0) + ' unit</span>' +
                  (item.lastPayment ? '<span class="text-slate-300" aria-hidden="true">·</span><span class="text-slate-500">Via ' + esc(item.lastPayment.split('(')[0].trim()) + '</span>' : '') +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="flex flex-wrap items-center gap-2.5 shrink-0">' +
              '<div class="mr-1">' + stockIndicator(item.stock) + '</div>' +
              '<button type="button" onclick="adjustStock(' + item.id + ', -1)" ' + (item.stock === 0 ? 'disabled' : '') + ' aria-label="Kurangi stok ' + esc(item.name) + '" class="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 transition-colors">' + SVG_MINUS + '</button>' +
              '<button type="button" onclick="adjustStock(' + item.id + ', 1)" aria-label="Tambah stok ' + esc(item.name) + '" class="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-slate-100 hover:bg-slate-200 text-indigo-700 transition-colors">' + SVG_PLUS + '</button>' +
              '<button type="button" onclick="openPay(' + item.id + ')" ' + (item.stock === 0 ? 'disabled' : '') + ' class="px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ' + (item.stock === 0 ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 text-white') + '">Bayar &amp; Jual</button>' +
              delHtml +
            '</div>' +
          '</div>';
        }).join('') + '</div>';
      } else {
        container.innerHTML = '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">' + filtered.map(item => {
          const isConfirm = confirmDeleteId === item.id;
          const delHtml = isConfirm
            ? '<div class="inline-flex items-center gap-1 ml-1">' +
                '<button type="button" onclick="confirmDelete(' + item.id + ')" class="px-2 py-1 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors">Ya</button>' +
                '<button type="button" onclick="cancelDelete()" class="px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors">Batal</button>' +
              '</div>'
            : '<button type="button" onclick="askDelete(' + item.id + ')" aria-label="Hapus ' + esc(item.name) + '" class="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors">' + SVG_TRASH + '</button>';

          return '<article class="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between hover:border-indigo-300 transition-colors">' +
            '<div>' +
              '<div class="aspect-[16/10] bg-slate-100 border-b border-slate-200 overflow-hidden">' +
                '<img src="' + esc(item.photo) + '" alt="' + esc(item.name) + '" class="w-full h-full object-cover" />' +
              '</div>' +
              '<div class="p-5 space-y-2.5">' +
                '<div class="flex items-center justify-between gap-2">' +
                  '<span class="text-xs font-semibold uppercase tracking-wide text-indigo-600">' + esc(item.category) + '</span>' +
                  stockIndicator(item.stock) +
                '</div>' +
                '<h3 class="font-bold text-base text-slate-900 leading-snug">' + esc(item.name) + '</h3>' +
                '<div class="flex items-baseline justify-between gap-2 pt-1">' +
                  '<p class="text-base font-extrabold text-emerald-700 tabular-nums font-mono">' + rupiah(item.price) + '</p>' +
                  '<p class="text-xs text-slate-500 tabular-nums">Terjual hari ini: <strong class="text-slate-800">' + (item.soldToday || 0) + '</strong> unit</p>' +
                '</div>' +
                (item.lastPayment ? '<p class="text-[11px] text-slate-500">Transaksi terakhir: <span class="font-medium text-slate-700">' + esc(item.lastPayment.split('(')[0].trim()) + '</span></p>' : '') +
              '</div>' +
            '</div>' +
            '<div class="px-5 pb-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">' +
              '<div class="flex items-center gap-1.5">' +
                '<button type="button" onclick="adjustStock(' + item.id + ', -1)" ' + (item.stock === 0 ? 'disabled' : '') + ' aria-label="Kurangi stok ' + esc(item.name) + '" class="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 transition-colors">' + SVG_MINUS + '</button>' +
                '<button type="button" onclick="adjustStock(' + item.id + ', 1)" aria-label="Tambah stok ' + esc(item.name) + '" class="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-slate-100 hover:bg-slate-200 text-indigo-700 transition-colors">' + SVG_PLUS + '</button>' +
                delHtml +
              '</div>' +
              '<button type="button" onclick="openPay(' + item.id + ')" ' + (item.stock === 0 ? 'disabled' : '') + ' class="px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ' + (item.stock === 0 ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 text-white') + '">Bayar &amp; Jual</button>' +
            '</div>' +
          '</article>';
        }).join('') + '</div>';
      }
    }

    function updateQrisPreview(key) {
      const box = document.getElementById('modal-qris-preview');
      const img = document.getElementById('modal-qris-img');
      const detail = document.getElementById('modal-qris-detail');
      const method = (STORE_PROFILE.payments || []).find(p => p.key === key && p.enabled);
      if (method && method.imageDataUrl) {
        img.src = method.imageDataUrl;
        detail.textContent = method.detail || '';
        box.classList.remove('hidden');
      } else {
        img.src = '';
        box.classList.add('hidden');
      }
    }

    window.openPay = function(id) {
      const item = catalogItems.find(i => i.id === id);
      if (!item || item.stock <= 0) return;
      pendingItemId = id;
      const imgEl = document.getElementById('modal-product-img');
      imgEl.src = item.photo;
      imgEl.alt = item.name;
      document.getElementById('modal-product-name').textContent = item.name;
      document.getElementById('modal-product-price').innerHTML =
        '<span class="font-bold text-emerald-700 font-mono tabular-nums">' + rupiah(item.price) + '</span> · Sisa stok: <strong class="text-slate-800 tabular-nums">' + item.stock + '</strong>';
      const enabled = (STORE_PROFILE.payments || []).filter(p => p.enabled);
      const wrap = document.getElementById('modal-payment-options');
      if (!enabled.length) {
        wrap.innerHTML = '<p class="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl p-3">Metode pembayaran belum tersedia saat ini.</p>';
        document.getElementById('confirm-pay-btn').disabled = true;
        updateQrisPreview('');
      } else {
        document.getElementById('confirm-pay-btn').disabled = false;
        wrap.innerHTML = enabled.map((p, idx) =>
          '<label class="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 hover:border-emerald-300 cursor-pointer bg-white">' +
            '<input type="radio" name="pay_opt" value="' + esc(p.key) + '" ' + (idx === 0 ? 'checked' : '') + ' onchange="updateQrisPreview(this.value)" class="mt-0.5 accent-emerald-600 cursor-pointer shrink-0" />' +
            '<div class="min-w-0"><p class="text-xs font-bold text-slate-900">' + esc(p.label) + '</p>' + (p.detail ? '<p class="text-xs text-slate-500 mt-0.5 break-words">' + esc(p.detail) + '</p>' : '') + '</div>' +
          '</label>'
        ).join('');
        updateQrisPreview(enabled[0].key);
      }
      const m = document.getElementById('pay-modal');
      m.classList.remove('hidden'); m.classList.add('flex');
    };

    function closeModal() {
      const m = document.getElementById('pay-modal');
      m.classList.add('hidden'); m.classList.remove('flex');
      pendingItemId = null;
    }

    document.getElementById('close-modal-btn').addEventListener('click', closeModal);
    document.getElementById('cancel-pay-btn').addEventListener('click', closeModal);
    document.getElementById('pay-modal').addEventListener('click', function(e) {
      if (e.target === this) closeModal();
    });
    window.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') closeModal();
    });

    document.getElementById('confirm-pay-btn').addEventListener('click', function() {
      const item = catalogItems.find(i => i.id === pendingItemId);
      const chosen = document.querySelector('input[name="pay_opt"]:checked');
      const method = chosen ? (STORE_PROFILE.payments || []).find(p => p.key === chosen.value) : null;
      const shortMethod = method ? (method.label.split('(')[0].trim() || method.label) : 'QRIS';
      if (item && item.stock > 0) {
        const nowTs = Date.now();
        item.stock -= 1;
        item.soldToday = (Number(item.soldToday) || 0) + 1;
        item.lastPayment = shortMethod;
        purchaseHistory.unshift({
          txId: 'TRX-' + nowTs.toString().slice(-6),
          productName: item.name,
          category: item.category,
          price: Number(item.price) || 0,
          method: shortMethod,
          time: formatTimeNow(),
          timestamp: nowTs
        });
        if (purchaseHistory.length > 200) purchaseHistory = purchaseHistory.slice(0, 200);
      }
      closeModal();
      renderStats();
      renderCatalog();
      renderPurchaseHistory();
    });

    document.querySelectorAll('.history-filter-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        historyFilter = this.getAttribute('data-filter') || 'all';
        document.querySelectorAll('.history-filter-btn').forEach(function(b) {
          const active = b.getAttribute('data-filter') === historyFilter;
          b.className = 'history-filter-btn px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ' + (active ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:text-slate-900');
        });
        renderPurchaseHistory();
      });
    });

    document.getElementById('btn-clear-history').addEventListener('click', function() {
      purchaseHistory = [];
      renderPurchaseHistory();
    });

    document.getElementById('p-photo-file').addEventListener('change', function(e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      document.getElementById('p-photo-name').textContent = file.name;
      const reader = new FileReader();
      reader.onload = function(ev) {
        if (typeof ev.target.result === 'string') {
          draftPhoto = ev.target.result;
          document.getElementById('p-preview').src = draftPhoto;
        }
      };
      reader.readAsDataURL(file);
    });

    document.getElementById('add-product-form').addEventListener('submit', function(e) {
      e.preventDefault();
      const name = document.getElementById('p-name').value.trim();
      if (!name) return;
      const category = document.getElementById('p-category').value.trim() || 'Produk';
      const price = Math.max(0, Number(document.getElementById('p-price').value) || 0);
      const stock = Math.max(0, parseInt(document.getElementById('p-stock').value, 10) || 0);

      catalogItems.unshift({
        id: Date.now(),
        name,
        category,
        price,
        stock,
        soldToday: 0,
        photo: draftPhoto
      });

      e.target.reset();
      draftPhoto = DEFAULT_PHOTO;
      document.getElementById('p-preview').src = DEFAULT_PHOTO;
      document.getElementById('p-photo-name').textContent = 'Menggunakan gambar bawaan';
      renderStats();
      renderCatalog();
    });

    document.getElementById('btn-reset-catalog').addEventListener('click', function() {
      catalogItems = DEFAULT_ITEMS.map(i => ({ ...i }));
      renderStats();
      renderCatalog();
    });

    document.getElementById('search-input').addEventListener('input', renderCatalog);
    document.getElementById('btn-grid').addEventListener('click', function() {
      viewMode = 'grid';
      this.className = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 bg-indigo-600 text-white';
      document.getElementById('btn-list').className = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 text-slate-600 hover:text-slate-900';
      renderCatalog();
    });
    document.getElementById('btn-list').addEventListener('click', function() {
      viewMode = 'list';
      this.className = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 bg-indigo-600 text-white';
      document.getElementById('btn-grid').className = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 text-slate-600 hover:text-slate-900';
      renderCatalog();
    });

    renderPaymentsSummary();
    renderStats();
    renderCatalog();
    renderPurchaseHistory();
  <\/script>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);

  return filename;
}
