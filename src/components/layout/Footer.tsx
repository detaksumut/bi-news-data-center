import { Link } from 'react-router-dom';
import Logo from '../ui/Logo';

export default function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-100 pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 md:col-span-2">
            <div className="mb-6">
              <Logo className="text-brand-dark" />
            </div>
            <p className="text-gray-500 text-sm leading-relaxed max-w-sm">
              Pusat Data & Fakta Nasional. Menguji kebijakan publik dengan transparansi data dan keadilan konstitusional berdasarkan UUD 1945.
            </p>
          </div>
          
          <div>
            <h4 className="font-bold text-gray-900 mb-6 uppercase text-xs tracking-widest">Navigasi</h4>
            <ul className="space-y-4">
              <li><Link to="/" className="text-sm text-gray-500 hover:text-emerald-600">Beranda</Link></li>
              <li><Link to="/pusat-data" className="text-sm text-gray-500 hover:text-emerald-600">Pusat Data</Link></li>
              <li><Link to="/pusat-data?tab=fact-check" className="text-sm text-gray-500 hover:text-emerald-600">Cek Fakta</Link></li>
              <li><Link to="/pusat-data?tab=visual" className="text-sm text-gray-500 hover:text-emerald-600">Visualisasi Data</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-gray-900 mb-6 uppercase text-xs tracking-widest">Legalitas</h4>
            <ul className="space-y-4">
              <li><Link to="#" className="text-sm text-gray-500 hover:text-emerald-600">Kebijakan Privasi</Link></li>
              <li><Link to="#" className="text-sm text-gray-500 hover:text-emerald-600">Syarat & Ketentuan</Link></li>
              <li><Link to="#" className="text-sm text-gray-500 hover:text-emerald-600">Tentang Kami</Link></li>
              <li><Link to="#" className="text-sm text-gray-500 hover:text-emerald-600">Redaksi</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-200 pt-10 flex flex-col md:row justify-between items-center gap-4 text-xs text-gray-400 font-medium">
          <p>© 2026 Berita Indonesia (BI NEWS). Hak Cipta Dilindungi.</p>
          <p>Motto: Menyajikan Sudut Pandang Berbeda</p>
        </div>
      </div>
    </footer>
  );
}
