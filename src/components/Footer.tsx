import { MapPin } from 'lucide-react';
import { StoreProfile } from '../types/catalog';

interface FooterProps {
  profile: StoreProfile;
}

export function Footer({ profile }: FooterProps) {
  const storeName = profile.name.trim() || 'VEDTECH';
  const storeAddress = profile.address.trim();

  return (
    <footer
      id="kontak"
      className="bg-white border-t border-slate-200 mt-12 py-7"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2.5 gap-y-1">
          <strong className="text-slate-900">{storeName}</strong>
          {storeAddress && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-slate-600">
                <MapPin className="w-3.5 h-3.5 text-indigo-600 shrink-0" aria-hidden="true" />
                <span>{storeAddress}</span>
              </span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <a
            href="mailto:deztrabrilliantpratama1@gmail.com"
            className="hover:text-indigo-600 transition-colors"
          >
            deztrabrilliantpratama1@gmail.com
          </a>
        </div>

        <div className="flex items-center gap-5 shrink-0">
          <a
            href="https://www.instagram.com/vedtechid?gwpx=MWdlcDdvMXNwbDRjcg=="
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-indigo-600 font-medium transition-colors whitespace-nowrap"
          >
            @vedtechid
          </a>
          <a
            href="https://lynk.id/vedtech"
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-700 hover:underline font-semibold whitespace-nowrap"
          >
            lynk.id/vedtech
          </a>
        </div>
      </div>
    </footer>
  );
}
