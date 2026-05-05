import { GoogleGenAI, Type } from "@google/genai";
import { ConstitutionalTest } from "../types";

let aiInstance: GoogleGenAI | null = null;

function getAI() {
  if (!aiInstance) {
    // Note: process.env.GEMINI_API_KEY is available in the build environment
    const key = process.env.GEMINI_API_KEY;
    if (!key || key.trim() === "") {
      throw new Error("GEMINI_API_KEY_MISSING");
    }
    aiInstance = new GoogleGenAI({ apiKey: key.trim() });
  }
  return aiInstance;
}

/**
 * PUSAT LOGIKA AUTOMATIC CONSTITUTIONAL AUDIT (ACA)
 * Menggunakan sistem analisis untuk menguji kebijakan terhadap UUD 1945
 * LANGSUNG dari Frontend (Best Practice AI Studio)
 */
export async function auditPolicyConstitutional(title: string, content: string): Promise<ConstitutionalTest[]> {
  try {
    const ai = getAI();
    
    const prompt = `
      Lakukan Audit Konstitusi (UUD 1945 Republik Indonesia) terhadap kebijakan pemerintah berikut secara PROFESIONAL dan TAJAM:
      
      JUDUL: ${title}
      KONTEN: ${content}
      
      TUGAS UTAMA:
      Uji kebijakan ini terutama terhadap kewajiban Pemerintah untuk menjamin Kesejahteraan Rakyat sesuai:
      - Pasal 27 ayat 2: Hak atas pekerjaan dan penghidupan yang layak.
      - Pasal 33 ayat 3: Kekayaan alam sebesar-besarnya untuk kemakmuran rakyat.
      - Pasal 34 ayat 1 & 2: Fakir miskin dipelihara negara dan pengembangan sistem jaminan sosial.

      Pilar Audit yang harus disertakan:
      1. 🛡️ Perlindungan Bangsa
      2. 💰 Kesejahteraan Umum
      3. 🎓 Mencerdaskan Bangsa
      4. 🌍 SDA untuk Rakyat (Focus Pasal 33)
      5. 🏥 Kesejahteraan Sosial (Focus Pasal 34)
      6. ⚖️ Keadilan Hukum
      7. 👨‍⚕️ Hak Hidup Layak (Focus Pasal 27)

      Berikan hasil audit dalam format JSON array. Pastikan analisis harus KRITIS jika ditemukan kebijakan yang berpotensi merugikan rakyat kecil atau melanggar marwah ekonomi konstitusi.
    `;

    const result = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              article: { type: Type.STRING, description: "Pasal atau ayat terkait (misal: Pasal 33 ayat 3)" },
              pilar: { type: Type.STRING, description: "Nama pilar dari 7 pilar di atas yang paling relevan" },
              analysis: { type: Type.STRING, description: "Analisis kritis singkat namun tajam" },
              compliance: { type: Type.BOOLEAN, description: "true jika kebijakan sejalan, false jika bertentangan/menyimpang" }
            },
            required: ["article", "pilar", "analysis", "compliance"]
          }
        }
      }
    });

    const responseText = result.text;
    if (!responseText) {
      console.warn("AI returned empty text");
      return [];
    }

    const auditData = JSON.parse(responseText);
    return auditData;
  } catch (error) {
    console.error("Critical Audit Error:", error);
    if (error instanceof Error) {
      if (error.message === "GEMINI_API_KEY_MISSING") {
        throw new Error("API Key belum diset. Buka menu Settings > Gemini API Key.");
      }
      if (error.message.includes("API key not valid") || error.message.includes("API_KEY_INVALID")) {
        throw new Error("API Key tidak valid. Silakan periksa di AI Studio Settings.");
      }
    }
    throw error;
  }
}

/**
 * Analisis komperatif terhadap implementasi dan respon masyarakat
 */
export async function analyzeImplementation(
  title: string, 
  policyContent: string, 
  publicResponse: string,
  constitutionalResults?: ConstitutionalTest[]
): Promise<string> {
  try {
    const ai = getAI();
    
    const constitutionalContext = constitutionalResults 
      ? `HASIL AUDIT KONSTITUSI SEBELUMNYA:
${constitutionalResults.map(r => `- ${r.article} (${r.pilar}): ${r.analysis} [Kesesuaian: ${r.compliance ? 'YA' : 'TIDAK'}]`).join('\n')}`
      : 'Belum ada data audit konstitusi formal.';

    const prompt = `
      Lakukan ANALISIS KOMPERATIF KRITIS terhadap implementasi kebijakan berikut.
      
      KONTEKS KEBIJAKAN:
      Judul: ${title}
      Isi Kebijakan: ${policyContent}
      
      ${constitutionalContext}
      
      RIAK RAKYAT / RESPON SOSIAL (Kenyataan di Lapangan dari Berbagai Sumber):
      ${publicResponse}
      
      TUGAS ANDA:
      1. Bandingkan niat tertulis kebijakan & hasil audit konstitusi dengan keluhan/riak yang muncul dari rakyat secara empiris.
      2. Identifikasi "Constitutional Gap" (Kesenjangan Konstitusional): Di mana letak kegagalan implementasi jika dibandingkan dengan Pasal 27, 33, atau 34 UUD 1945?
      3. Uji apakah riak/protes ini menunjukkan bahwa kebijakan justru menjadi "Anti-Rakyat" meskipun niat tertulisnya mungkin terlihat baik.
      4. Berikan simpulan tajam apakah kebijakan ini perlu direvisi total, diperbaiki implementasinya, atau dihentikan demi kepentingan rakyat kecil.
      
      Format Output: Markdown yang rapi dengan subjudul yang kuat. Gunakan bahasa yang objektif namun berpihak pada martabat kemanusiaan dan keadilan sosial sesuai marwah konstitusi RI.
    `;

    const result = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    });
    return result.text || "Gagal menghasilkan analisis.";
  } catch (error) {
    console.error("Implementation Analysis Error:", error);
    return "Gagal melakukan analisis komperatif implementasi.";
  }
}

/**
 * Memproses hasil ekstraksi berita untuk mendapatkan ringkasan dan konten yang bersih serta analisis dampak awal
 */
export async function processExtractedNews(rawTitle: string, rawContent: string): Promise<{ 
  title: string, 
  summary: string, 
  content: string,
  impact: {
    positive: string[],
    negative: string[],
    affectedGroups: string[]
  }
}> {
  try {
    const ai = getAI();
    
    const prompt = `
      Berikut adalah hasil ekstraksi berita kebijakan pemerintah:
      JUDUL ASLI: ${rawTitle}
      KONTEN ASLI: ${rawContent}

      TUGAS ANDA:
      1. Perbaiki judul jika ada karakter aneh atau format yang kurang oke.
      2. Bersihkan konten dari teks sampah (iklan, link terkait, navigasi yang ikut terambil).
      3. Buatlah ringkasan (summary) dalam 2-3 kalimat yang padat dan informatif.
      4. Analisis dampak kebijakan ini berdasarkan prinsip Kesejahteraan Rakyat (UUD 1945):
         - Dampak Positif (poin-poin manfaat untuk rakyat)
         - Dampak Negatif (poin-poin risiko atau kerugian rakyat)
         - Kelompok Terdampak (DAFTAR WAJIB: sebutkan minimal 2-3 target sosial, misal: Buruh, Petani, Rakyat Miskin, dll)

      Kembalikan dalam JSON object:
      {
        "title": "Judul Bersih",
        "summary": "Ringkasan padat dan informatif",
        "content": "Konten lengkap yang sudah dibersihkan",
        "impact": {
          "positive": ["Manfaat 1", "Manfaat 2"],
          "negative": ["Risiko 1", "Risiko 2"],
          "affectedGroups": ["Kelompok A", "Kelompok B"]
        }
      }

      PENTING: Pastikan "affectedGroups" adalah array dari string pendek, bukan satu string panjang. Minimal sebutkan 2 kelompok terdampak.
    `;

    const result = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            content: { type: Type.STRING },
            impact: {
              type: Type.OBJECT,
              properties: {
                positive: { type: Type.ARRAY, items: { type: Type.STRING } },
                negative: { type: Type.ARRAY, items: { type: Type.STRING } },
                affectedGroups: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["positive", "negative", "affectedGroups"]
            }
          },
          required: ["title", "summary", "content", "impact"]
        }
      }
    });

    const responseText = result.text;
    if (!responseText) throw new Error("AI returned empty processing result");
    
    return JSON.parse(responseText);
  } catch (error) {
    console.error("News Processing Error:", error);
    // Return original if AI fails but with a basic structure
    return {
      title: rawTitle,
      summary: rawContent.substring(0, 200) + "...",
      content: rawContent,
      impact: {
        positive: ["Analisis otomatis gagal, silakan tinjau manual."],
        negative: [],
        affectedGroups: ["Masyarakat Umum"]
      }
    };
  }
}
