import { ChangeEvent, FormEvent, useRef, useState } from 'react';
import { Plus, RotateCcw, Upload } from 'lucide-react';
import { CatalogItem, DEFAULT_PHOTO_URL } from '../types/catalog';
import { ProductImage } from './ProductImage';

interface AddProductFormProps {
  onAddProduct: (item: Omit<CatalogItem, 'id' | 'soldToday'>) => void;
  onResetCatalog: () => void;
}

export function AddProductForm({
  onAddProduct,
  onResetCatalog,
}: AddProductFormProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [draftPhoto, setDraftPhoto] = useState(DEFAULT_PHOTO_URL);
  const [photoFileName, setPhotoFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setPhotoFileName(file.name);
    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      const result = loadEvent.target?.result;
      if (typeof result === 'string') {
        setDraftPhoto(result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;

    onAddProduct({
      name: trimmedName,
      category: category.trim() || 'Produk',
      price: Math.max(0, Number(price) || 0),
      stock: Math.max(0, parseInt(stock, 10) || 0),
      photo: draftPhoto,
    });

    setName('');
    setCategory('');
    setPrice('');
    setStock('');
    setDraftPhoto(DEFAULT_PHOTO_URL);
    setPhotoFileName(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  return (
    <section
      id="tambah-produk"
      className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            Tambah Produk ke List Jualan
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Isi nama produk, upload gambar, atur harga jual, dan jumlah stok.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetCatalog}
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Reset Contoh Katalog
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-sm"
      >
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nama produk / template"
          aria-label="Nama produk atau template"
          className="lg:col-span-2 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
        />

        <input
          type="text"
          required
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Kategori (cth: Katalog / Minuman)"
          aria-label="Kategori produk"
          className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
        />

        <input
          type="number"
          min="0"
          required
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Harga jual (Rp)"
          aria-label="Harga jual dalam Rupiah"
          className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 tabular-nums focus:outline-none focus:border-indigo-500"
        />

        <input
          type="number"
          min="0"
          required
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          placeholder="Jumlah stok"
          aria-label="Jumlah stok awal"
          className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 tabular-nums focus:outline-none focus:border-indigo-500"
        />

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Tambah ke List
        </button>

        <div className="sm:col-span-2 lg:col-span-6 flex flex-wrap items-center gap-4 pt-1">
          <ProductImage
            src={draftPhoto}
            alt="Preview Produk"
            className="w-12 h-12 rounded-xl object-cover border border-slate-200 bg-slate-100 shrink-0"
          />

          <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-600">
            <span className="font-medium text-slate-700">Gambar Produk:</span>
            <label className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold cursor-pointer transition-colors whitespace-nowrap">
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              Pilih Gambar
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="sr-only"
              />
            </label>
            <span className="text-slate-400 truncate max-w-[220px]">
              {photoFileName ?? 'Menggunakan gambar bawaan'}
            </span>
          </div>
        </div>
      </form>
    </section>
  );
}
