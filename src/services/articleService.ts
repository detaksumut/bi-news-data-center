import { Article, ArticleType, FactCheckStatus } from '../types';

/**
 * PUSAT DATA ARSIP - BI NEWS
 * 
 * SISTEM INPUT DATA:
 * 1. Admin dapat menginput via halaman /admin.
 * 2. Data disimpan dalam localStorage untuk persistensi sesi di frontend saja.
 */

const STORAGE_KEY = 'binews_articles';

// Data Awal (Seed Data)
const initialArticles: Article[] = [
  {
    id: '1',
    type: ArticleType.POLICY,
    title: 'Dampak Kenaikan BBM terhadap Daya Beli Rakyat',
    slug: 'dampak-kenaikan-bbm',
    summary: 'Menganalisis korelasi kenaikan harga BBM bersubsidi dengan inflasi pangan dan penurunan daya beli masyarakat menengah ke bawah.',
    content: 'Kenaikan BBM berdampak domino pada biaya distribusi pangan...',
    author: 'Tim Riset BI News',
    date: '2024-05-01',
    imageUrl: 'https://images.unsplash.com/photo-1621210137740-42862804562c?auto=format&fit=crop&q=80&w=1200',
    videoUrl: '',
    constitutionalTests: [
      {
        article: 'Pasal 33 ayat 3',
        pilar: '🌍 SDA untuk Rakyat (Pasal 33)',
        analysis: 'Pengelolaan kekayaan alam harus digunakan sebesar-besarnya untuk kemakmuran rakyat, bukan untuk kepentingan pasar global semata.',
        compliance: false,
      },
      {
        article: 'Pasal 27 ayat 2',
        pilar: '👨‍⚕️ Hak Hidup Layak (Pasal 28)',
        analysis: 'Kenaikan harga mendadak tanpa kompensasi yang memadai mengancam standar hidup layak rakyat kecil.',
        compliance: false,
      }
    ],
    conclusion: 'Kebijakan ini memberatkan rakyat.'
  },
  {
    id: '2',
    type: ArticleType.FACT_CHECK,
    title: 'Benarkah Kebijakan X Merugikan Rakyat?',
    slug: 'cek-fakta-kebijakan-x',
    summary: 'Melacak klaim viral mengenai dampak negatif kebijakan X terhadap sektor pendidikan nasional.',
    content: 'Setelah melakukan cross-check dengan data resmi Kemendikbud...',
    author: 'Fakta Checker',
    date: '2024-05-02',
    status: FactCheckStatus.FALSE,
    conclusion: 'Klaim tersebut SALAH. Data menunjukkan peningkatan alokasi dana BOS sebesar 15%.'
  },
  {
    id: '3',
    type: ArticleType.VISUAL_DATA,
    title: 'Perbandingan Harga Sebelum & Sesudah Kebijakan',
    slug: 'visual-harga-pangan',
    summary: 'Infografis interaktif membandingkan harga 9 bahan pokok dalam 6 bulan terakhir.',
    content: 'Data dihimpun dari Pusat Informasi Harga Pangan Strategis (PIHPS)...',
    author: 'Data Visual Dept',
    date: '2024-05-03',
    conclusion: 'Tren kenaikan harga pangan melampaui kenaikan upah minimum nasional.'
  }
];

export const getArticles = async (): Promise<Article[]> => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error('Failed to parse articles from localStorage', e);
    }
  }
  
  // First time initialization
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initialArticles));
  return initialArticles;
};

export const addArticle = async (article: Article) => {
  const currentArticles = await getArticles();
  const updated = [article, ...currentArticles];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return article;
};

export const getFactOfDay = () => ({
  data: 'Inflasi tahunan mencapai 4.5% di kuartal I 2024.',
  insight: 'Laju inflasi ini tidak diimbangi dengan pertumbuhan gaji UMKM yang stagnan.'
});
