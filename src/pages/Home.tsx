import React, { useState, useEffect } from 'react';
import { ArrowRight, BarChart3, ShieldCheck, Scale, Database } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { getFactOfDay, getArticles } from '../services/articleService';
import { Article, ArticleType } from '../types';

export default function Home() {
  const factOfDay = getFactOfDay();
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getArticles().then(data => {
      setArticles(data);
      setLoading(false);
    });
  }, []);

  const featuredArticles = articles.slice(0, 3);

  return (
    <div className="flex flex-col pb-20">
      {/* Fact of Day Strip */}
      <div className="bg-[#1E293B] py-3 text-[#94A3B8] text-[13px] border-b border-[#334155]">
        <div className="max-w-7xl mx-auto px-4 flex gap-4 overflow-x-auto scrollbar-none whitespace-nowrap">
          <span className="text-[#F43F5E] font-bold uppercase tracking-wider shrink-0">⚡ FAKTA HARI INI:</span>
          <span className="font-medium">{factOfDay.data} — {factOfDay.insight}</span>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 bg-white border-b border-brand-border">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="text-5xl lg:text-6xl font-extrabold tracking-tight mb-8 leading-[1.05] text-brand-dark uppercase">
                Menguji Kebijakan <br/>
                <span className="text-[#E11D48]">Data & Konstitusi</span>
              </h1>
              <p className="text-lg text-[#475569] mb-12 leading-relaxed max-w-lg font-medium">
                Pusat data nasional yang menguji dampak nyata kebijakan pemerintah berdasarkan angka statistik dan marwah UUD 1945.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  to="/pusat-data"
                  className="px-8 py-4 bg-brand-dark text-white rounded font-bold uppercase tracking-wider text-sm hover:bg-[#E11D48] transition-all"
                >
                  Buka Laporan Data
                </Link>
                <Link
                  to="/pusat-data?tab=fact-check"
                  className="px-8 py-4 border-2 border-brand-dark rounded font-bold uppercase tracking-wider text-sm hover:bg-gray-50 transition-all"
                >
                  Cek Fakta Viral
                </Link>
              </div>
            </motion.div>

            <div className="grid grid-cols-2 gap-4">
               <div className="space-y-4 pt-12">
                  <div className="p-6 card-shadow bg-blue-50/50">
                    <BarChart3 className="text-blue-600 mb-4" size={32} />
                    <h3 className="font-bold text-sm mb-1 uppercase tracking-wider">Visualisasi</h3>
                    <p className="text-xs text-gray-500">Angka menjadi grafik yang mudah dimengerti.</p>
                  </div>
                  <div className="p-6 card-shadow">
                    <ShieldCheck className="text-emerald-600 mb-4" size={32} />
                    <h3 className="font-bold text-sm mb-1 uppercase tracking-wider">Konstitusional</h3>
                    <p className="text-xs text-gray-500">Uji pasal-pasal UUD 1945 pada tiap kebijakan.</p>
                  </div>
               </div>
               <div className="space-y-4">
                  <div className="p-6 card-shadow bg-rose-50/50 border-rose-100">
                    <Scale className="text-rose-600 mb-4" size={32} />
                    <h3 className="font-bold text-sm mb-1 uppercase tracking-wider">Independen</h3>
                    <p className="text-xs text-gray-500">Tidak menyerang pribadi, menguji substansi.</p>
                  </div>
                  <div className="aspect-[4/5] rounded-lg overflow-hidden card-shadow">
                    <img src="https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&q=80&w=600" className="w-full h-full object-cover" />
                  </div>
               </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 w-full py-20">
        <div className="flex items-end justify-between mb-12">
          <div>
            <h2 className="text-xs font-black text-[#E11D48] uppercase tracking-widest mb-2">Terbitan Terbaru</h2>
            <h3 className="text-3xl font-extrabold tracking-tight uppercase">Analisis Data Kebijakan</h3>
          </div>
          <Link to="/pusat-data" className="text-xs font-bold uppercase tracking-wider text-brand-dark hover:text-brand-rose transition-colors">
            Lihat Laporan Lengkap →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {featuredArticles.map((article) => (
            <Link 
              key={article.id} 
              to={`/pusat-data/${article.slug}`}
              className="card-shadow flex flex-col hover:-translate-y-1 transition-all"
            >
              <div className="aspect-video overflow-hidden bg-brand-bg relative border-b border-brand-border">
                {article.imageUrl ? (
                  <img src={article.imageUrl} alt={article.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-200">
                    <Database size={40} />
                  </div>
                )}
                <div className="absolute top-4 left-4">
                  <span className={cn(
                    "px-3 py-1 rounded text-[10px] font-bold uppercase tracking-wider shadow-sm",
                    article.type === ArticleType.POLICY ? "bg-blue-600 text-white" :
                    article.type === ArticleType.FACT_CHECK ? "bg-brand-rose text-white" : "bg-emerald-600 text-white"
                  )}>
                    {article.type.replace('_', ' ')}
                  </span>
                </div>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <h4 className="text-lg font-bold mb-3 leading-tight tracking-tight">
                  {article.title}
                </h4>
                <p className="text-[#475569] text-xs leading-relaxed line-clamp-3 mb-6">
                  {article.summary}
                </p>
                <div className="mt-auto flex flex-col gap-3">
                  {article.type === ArticleType.POLICY && (
                    <span className="uud-badge self-start italic">⚖️ UJI KONSTITUSI: UUD 45</span>
                  )}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-100 text-[10px] font-bold text-[#94A3B8] uppercase tracking-wider">
                    <span>{article.date}</span>
                    <span className="text-brand-dark">TIM RISET</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* DNA section */}
      <section className="bg-white border-y border-brand-border py-12">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-8 text-xs font-bold text-[#64748B]">
          <div className="flex items-center gap-2">
            <span className="text-brand-dark uppercase tracking-widest">DNA BRAND:</span>
            <span>Kami tidak menyerang pribadi. Kami menguji kebijakan dengan data dan konstitusi.</span>
          </div>
          <div className="flex items-center gap-6">
             <span className="uppercase tracking-[2px]">Bebas Hoaks</span>
             <span className="uppercase tracking-[2px]">Netralitas Data</span>
             <span className="uppercase tracking-[2px]">Marwah UUD 1945</span>
          </div>
        </div>
      </section>
    </div>
  );
}
