import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getArticles } from '../services/articleService';
import { Article, ArticleType, FactCheckStatus } from '../types';
import { cn } from '../lib/utils';
import { ArrowLeft, Share2, Printer, ShieldCheck, Scale, TrendingUp, TrendingDown, Users, ShieldAlert, Loader2, MessageCircle } from 'lucide-react';
import { motion } from 'motion/react';
import Logo from '../components/ui/Logo';

export default function ArticleDetail() {
  const { slug } = useParams();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getArticles().then(articles => {
      const found = articles.find(a => a.slug === slug);
      setArticle(found || null);
      setLoading(false);
    });
  }, [slug]);

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <Loader2 className="animate-spin text-brand-dark" size={40} />
    </div>
  );

  if (!article) return <div className="p-20 text-center font-bold text-gray-400 uppercase tracking-widest">Artikel tidak ditemukan</div>;

  const getEmbedUrl = (url: string) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? `https://www.youtube.com/embed/${match[2]}` : null;
  };

  const embedUrl = article.videoUrl ? getEmbedUrl(article.videoUrl) : null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <Link to="/pusat-data" className="inline-flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-brand-rose mb-12 transition-colors uppercase tracking-widest">
        <ArrowLeft size={14} />
        Kembali ke Pusat Data
      </Link>

      <header className="mb-12">
        <div className="flex items-center gap-4 mb-6">
           <span className={cn(
             "px-4 py-1.5 rounded text-[10px] font-black uppercase tracking-widest",
             article.type === ArticleType.POLICY ? "bg-blue-100 text-blue-800" :
             article.type === ArticleType.FACT_CHECK ? "bg-[#FEF2F2] text-[#991B1B]" : "bg-emerald-100 text-emerald-800"
           )}>
             {article.type.replace('_', ' ')}
           </span>
           <span className="text-gray-300">|</span>
           <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{article.date}</span>
        </div>
        <h1 className="text-3xl lg:text-5xl font-extrabold tracking-tight mb-8 leading-tight uppercase">
          {article.title}
        </h1>

        {article.imageUrl && !embedUrl && (
          <div className="mb-8 rounded-2xl overflow-hidden shadow-xl aspect-video bg-gray-100">
            <img src={article.imageUrl} alt={article.title} className="w-full h-full object-cover" />
          </div>
        )}

        {embedUrl && (
          <div className="mb-8 rounded-2xl overflow-hidden shadow-xl aspect-video bg-black">
            <iframe 
              width="100%" 
              height="100%" 
              src={embedUrl} 
              title="YouTube video player" 
              frameBorder="0" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowFullScreen
            ></iframe>
          </div>
        )}

        {article.videoUrl && !embedUrl && (
          <div className="mb-8 rounded-2xl overflow-hidden shadow-xl bg-black">
            <video className="w-full" controls src={article.videoUrl} />
          </div>
        )}

        <div className="flex items-center justify-between py-6 border-y border-brand-border">
           <div className="flex items-center gap-3">
              <Logo iconOnly className="w-10 h-10" />
              <div>
                 <p className="text-[10px] font-black uppercase tracking-widest text-[#1E293B]">{article.author}</p>
                 <p className="text-[9px] font-bold text-[#64748B] uppercase tracking-wider">Laporan Analis BI News</p>
              </div>
           </div>
           <div className="flex items-center gap-4">
              <button className="p-2.5 bg-white border border-brand-border rounded hover:bg-gray-50 transition-all shadow-sm"><Share2 size={16} /></button>
              <button className="p-2.5 bg-white border border-brand-border rounded hover:bg-gray-50 transition-all shadow-sm"><Printer size={16} /></button>
           </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="prose prose-sm max-w-none mb-20 text-[#475569] leading-relaxed font-medium">
         <div className="bg-[#F8FAFC] p-8 rounded-lg border border-brand-border mb-12">
            <p className="text-lg font-bold text-brand-dark leading-relaxed italic m-0">
               "{article.summary}"
            </p>
         </div>
         <div className="article-content" dangerouslySetInnerHTML={{ __html: article.content }} />
      </div>

      {/* Fact Check Box */}
      {article.type === ArticleType.FACT_CHECK && (
        <section className="mb-20 card-shadow">
           <div className="bg-[#F8FAFC] border-b border-brand-border p-6 flex items-center justify-between">
              <div className="flex items-center gap-2 text-brand-dark font-black uppercase tracking-widest text-[10px]">
                 <ShieldCheck size={18} className="text-[#E11D48]" />
                 KESIMPULAN VALIDASI
              </div>
              <div className={cn(
                 "px-4 py-1.5 rounded text-[11px] font-black tracking-widest uppercase",
                 article.status === FactCheckStatus.TRUE ? "bg-[#DCFCE7] text-[#166534]" :
                 article.status === FactCheckStatus.FALSE ? "bg-[#FEE2E2] text-[#991B1B]" : "bg-[#FEF9C3] text-[#854D0E]"
              )}>
                 Hasil: {article.status}
              </div>
           </div>
           <div className="p-8">
              <p className="text-2xl font-bold text-brand-dark leading-tight m-0">
                 {article.conclusion}
              </p>
           </div>
        </section>
      )}

      {/* POLICY SECTION: Constitutional Test & Impact */}
      {article.type === ArticleType.POLICY && (
        <div className="space-y-12 mb-20">
           {/* Uji Konstitusi */}
            <section>
              <div className="flex items-center gap-3 mb-8">
                 <Scale className="text-brand-dark" size={24} />
                 <h2 className="text-2xl font-black uppercase tracking-tighter">Hasil Audit Konstitusi</h2>
              </div>
              
              <div className="bg-[#F8FAFC] border border-brand-border p-6 rounded-2xl mb-8">
                <p className="text-[10px] font-black uppercase tracking-widest text-[#64748B] mb-4">Base Uji Konstitusi BI News :</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="flex items-center gap-2 text-[9px] font-bold uppercase"><span className="text-base">🛡️</span> Perlindungan Bangsa</div>
                  <div className="flex items-center gap-2 text-[9px] font-bold uppercase"><span className="text-base">💰</span> Kesejahteraan Umum</div>
                  <div className="flex items-center gap-2 text-[9px] font-bold uppercase"><span className="text-base">🎓</span> Mencerdaskan Bangsa</div>
                  <div className="flex items-center gap-2 text-[9px] font-bold uppercase"><span className="text-base">🌍</span> SDA untuk Rakyat</div>
                  <div className="flex items-center gap-2 text-[9px] font-bold uppercase"><span className="text-base">🏥</span> Kesejahteraan Sosial</div>
                  <div className="flex items-center gap-2 text-[9px] font-bold uppercase"><span className="text-base">⚖️</span> Keadilan Hukum</div>
                  <div className="flex items-center gap-2 text-[9px] font-bold uppercase"><span className="text-base">👨‍⚕️</span> Hak Hidup Layak</div>
                </div>
              </div>

              <div className="grid gap-6">
                 {article.constitutionalTests?.map((test, i) => (
                    <motion.div 
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1 }}
                      key={i} 
                      className={cn(
                        "card-shadow p-8 flex flex-col md:flex-row gap-8 items-start relative overflow-hidden",
                        test.compliance ? "border-l-8 border-emerald-500" : "border-l-8 border-rose-500"
                      )}
                    >
                       <div className="min-w-[180px]">
                          <span className={cn(
                            "inline-block px-3 py-1 rounded text-[10px] font-black uppercase tracking-widest mb-3",
                            test.compliance ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                          )}>
                            {test.article}
                          </span>
                          <p className="text-[11px] font-black text-brand-dark uppercase tracking-tight leading-tight">
                             {test.pilar}
                          </p>
                       </div>
                       <div className="flex-1">
                          <p className="text-[#475569] text-sm font-medium leading-relaxed mb-6">
                             {test.analysis}
                          </p>
                          <div className={cn(
                             "inline-flex items-center gap-2 font-black text-[10px] px-4 py-2 rounded-full uppercase tracking-widest border-2",
                             test.compliance ? "bg-[#DCFCE7] text-[#166534] border-[#86EFAC]" : "bg-[#FEE2E2] text-[#991B1B] border-[#FCA5A5]"
                          )}>
                             {test.compliance ? "✅ SEJALAN DENGAN KONSTITUSI" : "❌ BERTABRAKAN DENGAN KONSTITUSI"}
                          </div>
                       </div>
                    </motion.div>
                 ))}
              </div>
           </section>

           {/* Impact Analysis */}
           {article.impact && (
              <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="card-shadow bg-blue-50/20">
                    <div className="bg-[#F8FAFC] border-b border-brand-border p-5">
                       <h3 className="text-xs font-black uppercase tracking-widest text-blue-800 flex items-center gap-2">
                          <TrendingUp size={14} /> Dampak Positif
                       </h3>
                    </div>
                    <ul className="p-6 space-y-4">
                       {article.impact.positive.map((p, i) => (
                          <li key={i} className="flex items-start gap-3 text-xs text-[#475569] font-bold">
                             <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                             {p}
                          </li>
                       ))}
                    </ul>
                 </div>
                 <div className="card-shadow bg-rose-50/20">
                    <div className="bg-[#F8FAFC] border-b border-brand-border p-5">
                       <h3 className="text-xs font-black uppercase tracking-widest text-[#991B1B] flex items-center gap-2">
                          <TrendingDown size={14} /> Dampak Negatif
                       </h3>
                    </div>
                    <ul className="p-6 space-y-4">
                       {article.impact.negative.map((n, i) => (
                          <li key={i} className="flex items-start gap-3 text-xs text-[#475569] font-bold">
                             <span className="w-1.5 h-1.5 rounded-full bg-[#E11D48] mt-1.5 shrink-0" />
                             {n}
                          </li>
                       ))}
                    </ul>
                 </div>
                 <div className="col-span-full card-shadow bg-brand-dark p-8 text-white">
                    <div className="flex items-center gap-3 mb-6 text-[#94A3B8]">
                       <Users size={18} />
                       <h3 className="text-xs font-black uppercase tracking-widest">Kandungan Target Sosial</h3>
                    </div>
                    <div className="flex flex-wrap gap-3">
                       {Array.isArray(article.impact.affectedGroups) && article.impact.affectedGroups.filter(g => g && g.trim()).length > 0 ? (
                          article.impact.affectedGroups.filter(g => g && g.trim()).map((g, i) => (
                             <span key={i} className="px-4 py-2 bg-brand-rose/20 rounded text-[10px] font-black uppercase tracking-widest text-[#FDA4AF] border border-brand-rose/30 shadow-sm">
                                {g}
                             </span>
                          ))
                       ) : (
                          <div className="flex items-center gap-2 text-[10px] font-bold text-white/40 italic">
                             <ShieldAlert size={12} />
                             Masyarakat Umum / Target Luas
                          </div>
                       )}
                    </div>
                 </div>
              </section>
           )}

           {/* Final Verdict */}
           {article.implementationAnalysis && (
              <section className="bg-rose-50 border border-rose-100 card-shadow overflow-hidden">
                 <div className="bg-rose-900 px-6 py-3 flex items-center gap-2">
                    <MessageCircle size={14} className="text-white" />
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white">ANALISIS IMPLEMENTASI & RIAK RAKYAT</h3>
                 </div>
                 <div className="p-8">
                    <div className="prose prose-sm prose-rose max-w-none text-rose-900 font-medium leading-relaxed">
                       {article.implementationAnalysis.split('\n').map((line, i) => (
                          <p key={i} className="mb-2">{line}</p>
                       ))}
                    </div>
                 </div>
              </section>
           )}

           <section className="bg-white card-shadow relative overflow-hidden">
              <div className="p-10 border-l-8 border-brand-dark relative z-10">
                 <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-brand-subtle mb-4 italic">VERDIK AKHIR LAPORAN</h3>
                 <p className="text-2xl font-extrabold text-brand-dark leading-tight uppercase font-display italic tracking-tight">
                    {article.conclusion}
                 </p>
              </div>
              <div className="absolute top-0 right-0 h-full w-40 bg-[#F8FAFC] -skew-x-12 translate-x-20 -z-10" />
           </section>
        </div>
      )}

      {/* CTA Bottom */}
      <footer className="pt-20 border-t border-gray-100 flex flex-col items-center">
         <p className="text-gray-400 font-bold uppercase text-[10px] tracking-widest mb-6 italic">Bagikan Fakta Ini</p>
         <div className="flex gap-4">
            <button className="w-12 h-12 rounded-full border border-gray-200 flex items-center justify-center hover:bg-emerald-50 hover:text-emerald-600 transition-all">FB</button>
            <button className="w-12 h-12 rounded-full border border-gray-200 flex items-center justify-center hover:bg-emerald-50 hover:text-emerald-600 transition-all">TW</button>
            <button className="w-12 h-12 rounded-full border border-gray-200 flex items-center justify-center hover:bg-emerald-50 hover:text-emerald-600 transition-all">WA</button>
         </div>
      </footer>
    </div>
  );
}
