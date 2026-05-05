import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { getArticles } from '../services/articleService';
import { Article, ArticleType, FactCheckStatus } from '../types';
import { cn } from '../lib/utils';
import { BarChart3, ShieldCheck, Scale, Database, Search, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import { motion } from 'motion/react';

export default function PusatData() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'policy';
  const [searchQuery, setSearchQuery] = useState('');
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getArticles().then(data => {
      setArticles(data);
      setLoading(false);
    });
  }, []);

  const filteredArticles = articles.filter(a => {
    const matchesTab = 
      (activeTab === 'policy' && a.type === ArticleType.POLICY) ||
      (activeTab === 'fact-check' && a.type === ArticleType.FACT_CHECK) ||
      (activeTab === 'visual' && a.type === ArticleType.VISUAL_DATA);
    
    const matchesSearch = a.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          a.summary.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesTab && matchesSearch;
  });

  const tabs = [
    { id: 'policy', label: 'Fakta Kebijakan', icon: Scale, color: 'blue' },
    { id: 'fact-check', label: 'Cek Fakta', icon: ShieldCheck, color: 'orange' },
    { id: 'visual', label: 'Data Visual', icon: BarChart3, color: 'emerald' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-16">
      {/* Header */}
      <header className="mb-16 pb-12 border-b border-brand-border text-center md:text-left">
        <h1 className="text-4xl font-extrabold tracking-tight mb-4 uppercase">
          Pusat Data & Fakta Nasional
        </h1>
        <p className="text-[#475569] max-w-2xl text-lg font-medium leading-relaxed mx-auto md:mx-0">
          Menguji setiap narasi kebijakan dengan transparansi data statistik dan kerangka hukum UUD 1945.
        </p>
      </header>

      {/* Navigation Tabs */}
      <div className="flex flex-col md:flex-row gap-8 mb-12 items-center">
        <div className="flex-1 overflow-x-auto pb-2 scrollbar-none w-full">
          <div className="flex bg-[#F1F5F9] p-1 rounded-lg w-fit border border-brand-border">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSearchParams({ tab: tab.id })}
                  className={cn(
                    "flex items-center gap-3 px-8 py-3 rounded text-[11px] font-extrabold transition-all whitespace-nowrap uppercase tracking-widest",
                    isActive 
                      ? `bg-white text-brand-dark shadow-sm` 
                      : "text-[#64748B] hover:text-brand-dark"
                  )}
                >
                  <Icon size={16} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-subtle" size={16} />
          <input
            type="text"
            placeholder="Cari laporan atau klaim..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-brand-border rounded text-xs focus:outline-none focus:ring-1 focus:ring-brand-rose transition-all font-bold uppercase tracking-wider"
          />
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredArticles.length > 0 ? (
          filteredArticles.map((article) => (
            <motion.div
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              key={article.id}
              className="card-shadow flex flex-col group overflow-hidden bg-white"
            >
              <Link to={`/pusat-data/${article.slug}`} className="flex flex-col h-full">
                {article.imageUrl && (
                  <div className="h-48 overflow-hidden relative">
                    <img 
                      src={article.imageUrl} 
                      alt={article.title} 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-4 left-4">
                      <span className={cn(
                        "px-3 py-1 rounded text-[9px] font-black uppercase tracking-widest shadow-lg",
                        article.type === ArticleType.POLICY ? "bg-blue-600 text-white" : 
                        article.type === ArticleType.FACT_CHECK ? "bg-orange-500 text-white" : 
                        "bg-emerald-600 text-white"
                      )}>
                        {article.type.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                )}
                
                <div className="p-6 flex-1 flex flex-col">
                  <h3 className="text-lg font-bold mb-4 leading-tight tracking-tight group-hover:text-brand-rose transition-colors">
                    {article.title}
                  </h3>
                  <p className="text-[#475569] text-xs mb-8 line-clamp-3 leading-relaxed font-medium">
                    {article.summary}
                  </p>
                  
                  <div className="mt-auto">
                    {article.type === ArticleType.POLICY && <span className="uud-badge mb-4 italic">⚖️ UJI KONSTITUSI: UUD 45</span>}
                    {article.type === ArticleType.FACT_CHECK && (
                       <div className="mb-4">
                          <StatusBadge status={article.status!} />
                       </div>
                    )}
                    
                    <div className="flex items-center justify-between pt-6 border-t border-[#F1F5F9]">
                       <span className="text-[10px] font-extrabold text-[#64748B] uppercase tracking-widest">ID: BI-{article.id.padStart(4, '0')}</span>
                       <span className="text-[10px] font-black uppercase text-brand-dark px-2 py-0.5 bg-gray-100 rounded tracking-wider">DETAIL LAPORAN</span>
                    </div>
                </div>
                </div>
              </Link>
            </motion.div>
          ))
        ) : (
          <div className="col-span-full py-32 text-center flex flex-col items-center">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-4"><Search size={24} className="text-brand-subtle" /></div>
            <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400">Arsip tidak ditemukan</h3>
          </div>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: FactCheckStatus }) {
  const config = {
    [FactCheckStatus.TRUE]: { bg: 'bg-[#DCFCE7]', color: 'text-[#166534]', text: '✅ BENAR' },
    [FactCheckStatus.FALSE]: { bg: 'bg-[#FEE2E2]', color: 'text-[#991B1B]', text: '❌ SALAH' },
    [FactCheckStatus.MISLEADING]: { bg: 'bg-[#FEF9C3]', color: 'text-[#854D0E]', text: '⚠️ MENYESATKAN' },
  };

  const { bg, color, text } = config[status];

  return (
    <div className={cn("inline-block px-3 py-1 rounded text-[10px] font-black uppercase tracking-wider", bg, color)}>
      {text}
    </div>
  );
}
