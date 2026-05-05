import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Article, ArticleType, FactCheckStatus } from '../types';
import { addArticle } from '../services/articleService';
import { auditPolicyConstitutional, processExtractedNews, analyzeImplementation } from '../services/geminiService';
import { Shield, Sparkles, Send, Image as ImageIcon, FileText, CheckCircle2, AlertCircle, Loader2, Video, Upload, UploadCloud, Link as LinkIcon, Globe, MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Logo from '../components/ui/Logo';
import { cn } from '../lib/utils';

export default function Admin() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [auditLoading, setAuditLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    summary: '',
    content: '',
    type: ArticleType.POLICY,
    imageUrl: '',
    videoUrl: '',
    author: 'Pakar BI News',
    impact: {
      positive: [] as string[],
      negative: [] as string[],
      affectedGroups: [] as string[]
    },
    publicResponse: '',
  });
  
  const [constitutionalTests, setConstitutionalTests] = useState<any[]>([]);
  const [implementationAnalysis, setImplementationAnalysis] = useState('');
  const [implLoading, setImplLoading] = useState(false);
  const [fetchingPublicResponse, setFetchingPublicResponse] = useState(false);
  const [sourcesCount, setSourcesCount] = useState(0);
  const [activeSources, setActiveSources] = useState<{title: string, url: string}[]>([]);
  const [sourceUrlInput, setSourceUrlInput] = useState('');
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState<'image' | 'video' | null>(null);
  const [urlInput, setUrlInput] = useState('');
  const [fetchingNews, setFetchingNews] = useState(false);

  useEffect(() => {
    // Logic removed as per request to remove password
  }, []);

  const handleFetchNews = async () => {
    if (!urlInput) {
      alert('Masukkan URL berita terlebih dahulu');
      return;
    }

    setFetchingNews(true);
    try {
      const apiPath = import.meta.env.PROD ? '/uji-kebijakan/api/fetch-news' : '/api/fetch-news';
      const response = await fetch(apiPath, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlInput }),
      });

      const contentType = response.headers.get("content-type");
      let errorMessage = 'Gagal mengambil data';

      if (!response.ok) {
        if (contentType && contentType.includes("application/json")) {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
          if (errorData.suggestion) {
            errorMessage += `\n\nTips: ${errorData.suggestion}`;
          }
        } else {
          // It's probably HTML (error page from proxy/site)
          if (response.status === 403) {
            errorMessage = "Akses diblokir oleh website target (403 Forbidden). Website berita tersebut memproteksi kontennya dari pengambilan otomatis.\n\nTips: Silakan copy-paste teks berita secara manual ke form Konten Lengkap.";
          } else {
            errorMessage = `Server Error (${response.status}): Gagal mengambil konten.`;
          }
        }
        throw new Error(errorMessage);
      }

      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Respon server bukan format JSON yang valid.");
      }

      const { title: rawTitle, content: rawContent } = await response.json();
      
      // Use AI to clean and summarize
      const processed = await processExtractedNews(rawTitle, rawContent);
      
      setFormData(prev => ({
        ...prev,
        title: processed.title,
        summary: processed.summary,
        content: processed.content,
        impact: processed.impact
      }));
      
      alert('Data berita berhasil diambil dan diproses otomatis!');
    } catch (error) {
      console.error("Fetch News error:", error);
      alert(`Gagal mengambil berita: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setFetchingNews(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'imageUrl' | 'videoUrl') => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(type === 'imageUrl' ? 'image' : 'video');
    const formDataObj = new FormData();
    formDataObj.append('file', file);

    try {
      const apiPath = import.meta.env.PROD ? '/uji-kebijakan/api/upload' : '/api/upload';
      const response = await fetch(apiPath, {
        method: 'POST',
        body: formDataObj,
      });
      const data = await response.json();
      if (data.url) {
        setFormData(prev => ({ ...prev, [type]: data.url }));
      }
    } catch (error) {
      alert('Gagal mengupload file');
    } finally {
      setUploading(null);
    }
  };

  const handleAudit = async () => {
    if (!formData.title || !formData.content) {
      alert('WAJIB DIISI:\n1. Judul Kebijakan\n2. Konten Lengkap\n\nKedua bidang ini diperlukan agar AI dapat melakukan analisis konstitusi.');
      return;
    }
    setAuditLoading(true);
    setConstitutionalTests([]); // Clear previous tests
    try {
      const tests = await auditPolicyConstitutional(formData.title, formData.content);
      if (tests.length === 0) {
        alert('Hasil audit kosong. AI tidak menemukan relevansi atau gagal memproses teks.');
      } else {
        setConstitutionalTests(tests);
      }
    } catch (error) {
      console.error("Audit Error Detail:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      
      if (errorMessage === "GEMINI_API_KEY_MISSING") {
        alert('Kesalahan: API Key Gemini belum dikonfigurasi.\n\nBuka menu "Settings" di AI Studio dan pastikan API Key sudah benar.');
      } else if (errorMessage.includes("API key not valid") || errorMessage.includes("API_KEY_INVALID")) {
        alert('Kesalahan: API Key Gemini tidak valid.\n\nSilakan periksa menu "Settings" di AI Studio dan pastikan API Key sudah benar.');
      } else {
        alert(`Gagal Audit: ${errorMessage}`);
      }
    } finally {
      setAuditLoading(false);
    }
  };

  const handleImplementationAnalysis = async () => {
    if (constitutionalTests.length === 0) {
      alert('WAJIB DILAKUKAN DULU:\nAudit Konstitusi harus dilakukan terlebih dahulu agar AI memiliki dasar pembanding antara niat undang-undang dan riak rakyat.');
      return;
    }
    if (!formData.publicResponse || !formData.content) {
      alert('WAJIB DIISI:\n1. Konten Lengkap (untuk konteks kebijakan)\n2. Riak Rakyat / Respon Sosial\n\nKedua bidang ini diperlukan untuk analisis komparatif.');
      return;
    }
    setImplLoading(true);
    try {
      const result = await analyzeImplementation(formData.title, formData.content, formData.publicResponse, constitutionalTests);
      setImplementationAnalysis(result);
    } catch (error) {
      alert('Gagal melakukan analisis implementasi.');
    } finally {
      setImplLoading(false);
    }
  };

  const handleFetchPublicResponse = async () => {
    if (!sourceUrlInput.trim()) {
      alert('Silakan masukkan URL berita terlebih dahulu.');
      return;
    }

    // Split by whitespace/newline to handle multiple links
    let urls = sourceUrlInput.split(/\s+/).filter(u => u.trim().length > 0);
    
    if (urls.length === 0) return;

    setFetchingPublicResponse(true);
    let successCount = 0;
    
    for (const rawUrl of urls) {
      let url = rawUrl.trim();
      // Auto prepend http if missing
      if (!url.startsWith('http')) {
        url = 'https://' + url;
      }

    try {
      const apiPath = import.meta.env.PROD ? '/uji-kebijakan/api/fetch-news' : '/api/fetch-news';
      const response = await fetch(apiPath, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
        const data = await response.json();

        if (!response.ok) {
          console.error(`Error fetching ${url}:`, data.error);
          continue; // Skip failed URLs
        }

        const newSourceTitle = data.title;
        const newSourceContent = `\n\n--- SUMBER: ${newSourceTitle} ---\n${data.content}\n`;
        
        setFormData(prev => ({
          ...prev,
          publicResponse: prev.publicResponse + newSourceContent
        }));
        
        setActiveSources(prev => [...prev, { title: newSourceTitle, url }]);
        setSourcesCount(prev => prev + 1);
        successCount++;
      } catch (error: any) {
        console.error(`Fetch failed for ${url}:`, error);
      }
    }

    setFetchingPublicResponse(false);
    setSourceUrlInput(''); // Clear input after processing
    
    if (successCount > 0) {
      alert(`Berhasil menambahkan ${successCount} sumber berita.`);
    } else {
      alert('Gagal mengambil berita dari link yang diberikan. Pastikan link valid dan dapat diakses.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    const newArticle: Article = {
      id: Date.now().toString(),
      ...formData,
      impact: {
        ...formData.impact,
        affectedGroups: Array.isArray(formData.impact.affectedGroups) 
          ? formData.impact.affectedGroups.filter(g => g && g.trim())
          : []
      },
      slug: formData.title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, ''),
      date: new Date().toISOString().split('T')[0],
      constitutionalTests: constitutionalTests.length > 0 ? constitutionalTests : undefined,
      implementationAnalysis: implementationAnalysis || undefined,
      conclusion: constitutionalTests.length > 0 
        ? `Berdasarkan hasil audit, kebijakan ini memiliki tingkat kesesuaian konstitusi tertentu.`
        : 'Menunggu analisis mendalam.',
    };

    try {
      await addArticle(newArticle);
      setLoading(false);
      navigate('/');
    } catch (error) {
      alert('Gagal menyiman artikel ke server');
      setLoading(false);
    }
  };

  return (
    <div className="pt-32 pb-20 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto px-4">
        <header className="mb-10 flex items-end justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Logo iconOnly className="scale-75 -ml-2" />
              <h1 className="text-3xl font-black tracking-tighter text-brand-dark">UJI KONSTITUSI</h1>
            </div>
            <p className="text-gray-500 font-medium">Input Data Kebijakan & Jalankan Uji Konstitusi 1945 secara real-time</p>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Automatic Fetch Section */}
            <div className="bg-emerald-900 text-white p-8 rounded-2xl shadow-lg border-b-4 border-emerald-950 relative overflow-hidden">
              <div className="absolute right-0 top-0 opacity-10 -mr-10 -mt-10">
                <Globe size={180} />
              </div>
              <div className="relative z-10">
                <h3 className="text-xs font-black uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Sparkles size={16} className="text-yellow-400" />
                  AUTO-FILL DENGAN LINK
                </h3>
                <p className="text-sm font-medium text-emerald-100 mb-6 max-w-md">
                  Masukkan link berita dari media online (Kompas, Detik, Kemenkes, dll) untuk mengisi data secara otomatis.
                </p>
                <div className="flex flex-col md:flex-row gap-3">
                  <div className="flex-1 relative">
                    <input 
                      type="url" 
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder="Paste link berita di sini..."
                      className="w-full pl-4 pr-10 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-white/40 focus:bg-white/20 outline-none transition-all font-medium"
                    />
                    <Globe className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30" size={18} />
                  </div>
                  <button 
                    type="button"
                    onClick={handleFetchNews}
                    disabled={fetchingNews}
                    className="px-6 py-3 bg-yellow-400 text-emerald-950 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-yellow-300 transition-all flex items-center justify-center gap-2"
                  >
                    {fetchingNews ? <Loader2 className="animate-spin" size={16} /> : <UploadCloud size={16} />}
                    {fetchingNews ? 'Memproses...' : 'Ambil Link'}
                  </button>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="bg-white p-8 rounded-2xl shadow-sm border border-brand-border space-y-6">
              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-[#1E293B] mb-2">Judul Kebijakan / Berita <span className="text-red-500">*</span></label>
                <input 
                  type="text" 
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-brand-border focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all font-medium"
                  placeholder="Contoh: Dampak Impor Beras terhadap Petani Lokal"
                />
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-[#1E293B] mb-2">Tipe Konten</label>
                  <select 
                    value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value as ArticleType})}
                    className="w-full px-4 py-3 rounded-xl border border-brand-border focus:ring-2 focus:ring-emerald-500 outline-none font-medium"
                  >
                    <option value={ArticleType.POLICY}>Kebijakan Publik</option>
                    <option value={ArticleType.FACT_CHECK}>Cek Fakta</option>
                    <option value={ArticleType.VISUAL_DATA}>Visual Data</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-4 rounded-xl border border-dashed border-gray-200">
                    <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-3 flex items-center gap-2">
                       <ImageIcon size={14} /> Gambar Utama
                    </label>
                    <div className="space-y-3">
                      <div className="relative">
                        <input 
                          type="text" 
                          value={formData.imageUrl}
                          onChange={(e) => setFormData({...formData, imageUrl: e.target.value})}
                          className="w-full px-4 py-3 pr-12 rounded-xl border border-brand-border bg-white focus:ring-2 focus:ring-emerald-500 outline-none font-medium text-xs"
                          placeholder="Paste URL gambar (https://...)"
                        />
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300">
                          <ImageIcon size={16} />
                        </div>
                      </div>
                      <button 
                        type="button"
                        onClick={() => imageInputRef.current?.click()}
                        disabled={uploading === 'image'}
                        className="w-full flex items-center justify-center gap-2 py-2.5 bg-white border border-brand-border rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-100 transition-colors shadow-sm"
                      >
                        {uploading === 'image' ? <Loader2 size={14} className="animate-spin" /> : <UploadCloud size={14} />}
                        {uploading === 'image' ? 'Uploading...' : 'Upload dari Perangkat'}
                      </button>
                      <input 
                        type="file" 
                        ref={imageInputRef}
                        onChange={(e) => handleFileUpload(e, 'imageUrl')}
                        className="hidden" 
                        accept="image/*"
                      />
                    </div>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-xl border border-dashed border-gray-200">
                    <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-3 flex items-center gap-2">
                       <Video size={14} /> Video Konten
                    </label>
                    <div className="space-y-3">
                      <div className="relative">
                        <input 
                          type="text" 
                          value={formData.videoUrl}
                          onChange={(e) => setFormData({...formData, videoUrl: e.target.value})}
                          className="w-full px-4 py-3 pr-12 rounded-xl border border-brand-border bg-white focus:ring-2 focus:ring-emerald-500 outline-none font-medium text-xs"
                          placeholder="YouTube URL atau file"
                        />
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300">
                          <Video size={16} />
                        </div>
                      </div>
                      <button 
                        type="button"
                        onClick={() => videoInputRef.current?.click()}
                        disabled={uploading === 'video'}
                        className="w-full flex items-center justify-center gap-2 py-2.5 bg-white border border-brand-border rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-100 transition-colors shadow-sm"
                      >
                        {uploading === 'video' ? <Loader2 size={14} className="animate-spin" /> : <UploadCloud size={14} />}
                        {uploading === 'video' ? 'Uploading...' : 'Upload dari Perangkat'}
                      </button>
                      <input 
                        type="file" 
                        ref={videoInputRef}
                        onChange={(e) => handleFileUpload(e, 'videoUrl')}
                        className="hidden" 
                        accept="video/*"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-[#1E293B] mb-2">Ringkasan (Summary) <span className="text-red-500">*</span></label>
                <textarea 
                  required
                  rows={2}
                  value={formData.summary}
                  onChange={(e) => setFormData({...formData, summary: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-brand-border focus:ring-2 focus:ring-emerald-500 outline-none font-medium text-sm"
                  placeholder="Ringkasan singkat isi berita..."
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-[#1E293B] mb-2">Konten Lengkap <span className="text-red-500">*</span></label>
                <textarea 
                  required
                  rows={8}
                  value={formData.content}
                  onChange={(e) => setFormData({...formData, content: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-brand-border focus:ring-2 focus:ring-emerald-500 outline-none font-medium text-sm"
                  placeholder="Tulis detail kebijakan di sini secara lengkap..."
                />
              </div>

              {/* Impact Analysis Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                  <label className="block text-[10px] font-black uppercase tracking-widest text-emerald-800 mb-2">Dampak Positif (AI Generated)</label>
                  <textarea 
                    rows={3}
                    value={formData.impact.positive.join('\n')}
                    onChange={(e) => setFormData({...formData, impact: { ...formData.impact, positive: e.target.value.split('\n').filter(s => s.trim()) }})}
                    className="w-full p-3 rounded-lg bg-white border border-emerald-200 text-xs font-medium outline-none"
                    placeholder="Satu pilar per baris..."
                  />
                </div>
                <div className="p-4 bg-rose-50 rounded-xl border border-rose-100">
                  <label className="block text-[10px] font-black uppercase tracking-widest text-rose-800 mb-2">Dampak Negatif (AI Generated)</label>
                  <textarea 
                    rows={3}
                    value={formData.impact.negative.join('\n')}
                    onChange={(e) => setFormData({...formData, impact: { ...formData.impact, negative: e.target.value.split('\n').filter(s => s.trim()) }})}
                    className="w-full p-3 rounded-lg bg-white border border-rose-200 text-xs font-medium outline-none"
                    placeholder="Satu pilar per baris..."
                  />
                </div>
                <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 md:col-span-2">
                  <label className="block text-[10px] font-black uppercase tracking-widest text-blue-800 mb-2">Kandungan Target Sosial (AI Generated)</label>
                  <input 
                    type="text"
                    value={formData.impact.affectedGroups.join(', ')}
                    onChange={(e) => setFormData({...formData, impact: { ...formData.impact, affectedGroups: e.target.value.split(',').map(s => s.trim()).filter(s => s) }})}
                    className="w-full p-3 rounded-lg bg-white border border-blue-200 text-xs font-medium outline-none"
                    placeholder="Pisahkan dengan koma (misal: Petani, Buruh, UKM)"
                  />
                </div>
              </div>

              {/* Implementation / Public Riot Section */}
              <div className="pt-6 border-t border-brand-border">
                <div className="bg-rose-50 p-6 rounded-2xl border border-rose-100">
                  <h3 className="text-xs font-black uppercase tracking-widest text-rose-900 mb-4 flex items-center gap-2">
                    <MessageCircle size={16} /> ANALISIS KOMPARATIF: RIAK RAKYAT & IMPLEMENTASI
                  </h3>
                  <p className="text-[10px] font-medium text-rose-700 mb-4">
                    Gunakan bagian ini jika kebijakan sudah berjalan dan ada respon/riak dari masyarakat. Masukkan link-link berita protes/dampak kebijakan secara bertahap.
                  </p>

                  <div className="space-y-4 mb-4">
                    <div className="flex gap-2">
                      <div className="flex-1 relative">
                        <textarea 
                          rows={2}
                          value={sourceUrlInput}
                          onChange={(e) => setSourceUrlInput(e.target.value)}
                          className="w-full pl-4 pr-10 py-3 rounded-xl border border-rose-200 bg-white focus:ring-2 focus:ring-rose-500 outline-none font-medium text-xs shadow-inner resize-none"
                          placeholder="Paste satu atau lebih URL berita di sini (pisahkan dengan spasi/baris baru)..."
                        />
                        <LinkIcon className="absolute right-3 top-3 text-rose-300" size={14} />
                      </div>
                      <button
                        type="button"
                        onClick={handleFetchPublicResponse}
                        disabled={fetchingPublicResponse || !sourceUrlInput}
                        className="bg-rose-600 text-white px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-2 hover:bg-rose-700 disabled:opacity-50 transition-all border-b-2 border-rose-900"
                      >
                        {fetchingPublicResponse ? <Loader2 size={12} className="animate-spin" /> : <Globe size={12} />}
                        {fetchingPublicResponse ? 'Menambah...' : 'Tambah'}
                      </button>
                    </div>

                    {activeSources.length > 0 && (
                      <div className="bg-white/50 p-3 rounded-xl border border-rose-100 space-y-2">
                        <p className="text-[9px] font-black text-rose-900 uppercase tracking-widest flex items-center gap-2 mb-1">
                          <CheckCircle2 size={10} /> {activeSources.length} SUMBER TERVERIFIKASI
                        </p>
                        <div className="max-h-24 overflow-y-auto space-y-1">
                          {activeSources.map((src, i) => (
                            <div key={i} className="flex items-center justify-between bg-white p-2 rounded border border-rose-50 group">
                              <p className="text-[9px] font-medium text-gray-600 truncate max-w-[80%]">
                                <span className="font-bold text-rose-700">#{i+1}</span> {src.title}
                              </p>
                              <LinkIcon size={10} className="text-gray-300" />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="relative">
                      <textarea 
                        rows={3}
                        value={formData.publicResponse}
                        onChange={(e) => setFormData({...formData, publicResponse: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-rose-200 bg-white/50 focus:ring-2 focus:ring-rose-500 outline-none font-medium text-[10px] text-gray-500 italic"
                        placeholder="Tekstur riak rakyat akan terakumulasi di sini secara otomatis..."
                        readOnly
                      />
                      <div className="absolute top-2 right-2 flex gap-1">
                         <button 
                            type="button"
                            onClick={() => {
                               setFormData(prev => ({ ...prev, publicResponse: '' }));
                               setActiveSources([]);
                               setSourcesCount(0);
                            }}
                            className="text-[8px] bg-rose-100 text-rose-600 px-2 py-0.5 rounded hover:bg-rose-200 uppercase font-black"
                         >
                            Reset Semua Sumber
                         </button>
                      </div>
                    </div>
                  </div>
                  <button 
                    type="button"
                    onClick={handleImplementationAnalysis}
                    disabled={implLoading}
                    className={cn(
                      "w-full py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2",
                      constitutionalTests.length > 0 
                        ? "bg-rose-600 text-white hover:bg-rose-700" 
                        : "bg-gray-200 text-gray-400 cursor-not-allowed"
                    )}
                  >
                    {implLoading ? <Loader2 className="animate-spin" size={14} /> : <Sparkles size={14} />}
                    {constitutionalTests.length > 0 
                      ? (implLoading ? 'Memproses Audit Komparatif...' : 'Jalankan Audit Komparatif (Konstitusi vs Lapangan)')
                      : 'Audit Konstitusi Diperlukan Dahulu'}
                  </button>
                  
                  {implementationAnalysis && (
                    <div className="mt-4 p-4 bg-white border border-rose-200 rounded-xl">
                      <p className="text-[10px] font-bold text-rose-900 mb-2 font-mono">HASIL ANALISIS KOMPARATIF:</p>
                      <div className="text-[10px] text-gray-700 prose prose-slate max-w-none prose-xs">
                        {implementationAnalysis.split('\n').map((line, i) => (
                          <p key={i} className="mb-1 leading-relaxed">{line}</p>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <button 
                type="button"
                onClick={handleAudit}
                disabled={auditLoading}
                className="flex-1 bg-brand-dark text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:opacity-90 transition-all flex items-center justify-center gap-3 border-b-4 border-black"
              >
                {auditLoading ? <Loader2 className="animate-spin" /> : <Sparkles size={18} className="text-yellow-400" />}
                Jalankan Audit Konstitusi
              </button>
              
              <button 
                type="submit"
                disabled={loading}
                className="px-10 bg-[#E11D48] text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:opacity-90 transition-all flex items-center justify-center gap-3 border-b-4 border-red-900 shadow-lg"
              >
                {loading ? <Loader2 className="animate-spin" /> : <Send size={18} />}
                Publish
              </button>
            </div>
          </form>
        </div>

        <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-brand-border">
              <h3 className="text-xs font-black uppercase tracking-widest text-brand-dark mb-4 flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-500" />
                HASIL UJI KONSTITUSI
              </h3>
              
              <AnimatePresence mode="wait">
                {auditLoading ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="py-12 flex flex-col items-center justify-center text-center"
                  >
                    <Loader2 className="animate-spin text-brand-dark mb-4" size={32} />
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest animate-pulse">Sedang Menghitung <br/> Indeks Konstitusi...</p>
                  </motion.div>
                ) : constitutionalTests.length > 0 ? (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-3"
                  >
                    {constitutionalTests.map((test, i) => (
                      <div key={i} className={cn(
                        "p-3 rounded-xl border transition-all",
                        test.compliance ? "bg-emerald-50 border-emerald-100" : "bg-rose-50 border-rose-100"
                      )}>
                        <div className="flex items-center justify-between mb-1">
                          <span className={cn(
                            "text-[8px] font-black uppercase px-2 py-0.5 rounded",
                            test.compliance ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"
                          )}>{test.pilar}</span>
                          {test.compliance ? (
                            <CheckCircle2 size={12} className="text-emerald-600" />
                          ) : (
                            <AlertCircle size={12} className="text-rose-600" />
                          )}
                        </div>
                        <p className="text-[10px] text-gray-700 leading-tight font-medium mb-1">{test.analysis}</p>
                        <p className="text-[9px] font-black text-gray-400 tracking-tighter">{test.article}</p>
                      </div>
                    ))}
                  </motion.div>
                ) : (
                  <div className="py-10 text-center">
                    <FileText size={32} className="mx-auto text-gray-200 mb-2" />
                    <p className="text-[10px] font-medium text-gray-400">Belum ada hasil uji. <br/> Tekan tombol audit di samping.</p>
                  </div>
                )}
              </AnimatePresence>
            </div>

            <div className="p-6 bg-emerald-50 rounded-2xl border border-emerald-100">
              <p className="text-[10px] font-bold text-emerald-800 leading-tight">
                💡 Sistem akan menguji berita Anda terhadap UUD 1945, termasuk Pasal 33 (SDA), Pasal 34 (Sosial), dan Pasal 28 (Hak Hidup Layak).
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
