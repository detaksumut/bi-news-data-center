import express from "express";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import multer from "multer";
import path from "path";
import fs from "fs";
import axios from "axios";
import * as cheerio from "cheerio";

dotenv.config();

const app = express();
const PORT = 3000;
const UPLOADS_DIR = path.join(process.cwd(), "uploads");

app.use(express.json({ limit: "1mb" }));

// Ensure uploads directory exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// API: Upload
app.post(["/api/upload", "/uji-kebijakan/api/upload"], upload.single("file"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  const fileUrl = `/uploads/${req.file.filename}`;
  res.json({ url: fileUrl });
});

// Serve uploads statically
app.use("/uploads", express.static(UPLOADS_DIR));

// API: Fetch News from URL
app.post(["/api/fetch-news", "/uji-kebijakan/api/fetch-news"], async (req, res) => {
  const { url } = req.body;
  
  if (!url) {
    return res.status(400).json({ error: "URL is required" });
  }

  try {
    const response = await axios.get(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
        "Accept-Language": "id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7",
        "Referer": "https://www.google.com/",
        "Cache-Control": "no-cache"
      },
      timeout: 15000
    });

    const html = response.data as string;
    const $ = cheerio.load(html);
    
    // Check for bot detection signs early
    const isBotChallenge = html.includes("Cloudflare") || html.includes("challenge-running") || html.includes("sucuri") || html.includes("Checking your browser");
    
    // 1. Try to get title more aggressively
    let title = $("h1").first().text().trim();
    if (!title || title.length < 5) title = $("meta[property='og:title']").attr("content")?.trim();
    if (!title || title.length < 5) title = $("meta[name='twitter:title']").attr("content")?.trim();
    if (!title || title.length < 5) title = $("title").text().split("|")[0].split("-")[0].trim();
    
    // Ensure title is reasonably descriptive
    if (!title || title.length < 5 || title.toLowerCase() === "loading") {
      title = "Berita Terbaru";
    }

    // 2. Try JSON-LD first (Often contains clean article body)
    let content = "";
    $('script[type="application/ld+json"]').each((i, el) => {
      try {
        const data = JSON.parse($(el).html() || "{}");
        const jsonContent = data.articleBody || data.description || (Array.isArray(data) ? data.find((item: any) => item.articleBody)?.articleBody : null);
        if (jsonContent && jsonContent.length > content.length) {
          content = jsonContent;
        }
      } catch (e) {}
    });

    // 3. Fallback to selectors if JSON-LD is missing or short
    if (content.length < 300) {
      // Remove unwanted elements before selector extraction
      $("script, style, iframe, nav, footer, header, aside, .ads, .advertisement, .related, .sharing, .social-share, .tags, .comment, #comments, .recommendation, .video-player, .caption, .metadata").remove();

      const articleSelectors = [
        "article", "main", "[itemprop='articleBody']", 
        ".read__content", ".detail__body-text", ".detail-content",
        ".detail-deskripsi", ".post-content", ".entry-content",
        ".article-content", ".article-body", ".entry-body",
        ".post-body", ".content-artikel", ".news-content",
        ".article__content", "#article-body", "#content-main", ".body-content",
        ".txt-article", ".mdk-body-news", ".detail-text", "[data-testid='article-content']",
        ".story-body", ".post-main", ".article-page", ".content-main", ".post-text",
        "#detikdetailtext", ".detail_text", ".inner-content-body", ".content-detik", ".detail_content",
        ".itp_bodycontent", ".itp_maincontent", ".articleBody", ".article-text", ".post-inner",
        ".entry-content-single", ".entry-text", ".article-description", ".news-text", ".text-content"
      ];
      
      const noiseSelectors = "script, style, iframe, nav, footer, header, aside, .ads, .advertisement, .related, .sharing, .social-share, .tags, .comment, #comments, .recommendation, .video-player, .caption";

      const articleElement = $(articleSelectors.join(", "));
      
      if (articleElement.length > 0) {
        const container = articleElement.first();
        // Try strictly fetching P and LI tags (best quality)
        const textBlocks = container.find("p, li").map((i, el) => $(el).text().trim()).get().filter(t => t.length > 15);
        if (textBlocks.length > 3) {
          content = textBlocks.join("\n\n");
        }
        
        // If still empty/short, try container children
        if (content.length < 400) {
          const fallbackContent = container.clone().children(noiseSelectors).remove().end().children().map((i, el) => {
            const text = $(el).text().trim();
            return (text.length > 30) ? text : "";
          }).get().filter(t => t.length > 0).join("\n\n");
          if (fallbackContent.length > content.length) content = fallbackContent;
        }
      } 
    }
    
    // 4. Fallback: Search for any block that looks like an article (Text Density Check)
    if (content.length < 600) {
      let maxText = "";
      let maxScore = 0;

      $("div, section, article").each((i, el) => {
        const area = $(el).clone();
        area.find("script, style, nav, footer, header, .related").remove();
        const pTags = area.find("p");
        const text = area.text().trim();
        const pCount = pTags.length;
        const textLength = text.length;
        
        if (textLength > 300) {
          const score = textLength + (pCount * 150);
          if (score > maxScore) {
            maxScore = score;
            const paragraphs = pTags.map((idx, p) => $(p).text().trim()).get().filter(t => t.length > 20);
            maxText = paragraphs.length > 2 ? paragraphs.join("\n\n") : text.substring(0, 10000);
          }
        }
      });
      
      if (maxText.length > content.length) content = maxText;
    }

    // 5. Check meta description as a last resort
    if (content.length < 150) {
      const metaKeys = ["description", "og:description", "twitter:description"];
      for (const key of metaKeys) {
        const val = $(`meta[name='${key}'], meta[property='${key}']`).attr("content");
        if (val && val.length > 80) {
          content = val + (content.length > 0 ? "\n\n" + content : "");
          break;
        }
      }
    }

    // Cleaning pass
    content = content
      .replace(/Baca Juga:.*$/gm, "") 
      .replace(/Simak Video .*$/gm, "") 
      .replace(/© \d{4} .*$/gm, "") 
      .replace(/Copyright .*$/gim, "")
      .replace(/\n\s*\n/g, "\n\n")
      .trim();

    if (content.length < 50) {
      if (isBotChallenge) {
        throw new Error("Situs ini menggunakan proteksi anti-bot (Cloudflare/Sucuri). Sistem tidak dapat mengambil konten secara otomatis.");
      }
      throw new Error("Gagal mengekstrak konten berita. Target website mungkin menggunakan proteksi tinggi atau konten tidak ditemukan.");
    }

    res.json({ title, content });
  } catch (error: any) {
    console.error("Fetch News Error:", error);
    if (error.response?.status === 403) {
      return res.status(403).json({ 
        error: "Akses diblokir oleh sistem keamanan website target (403 Forbidden).",
        suggestion: "Situs berita ini menggunakan proteksi anti-bot. Silakan copy-paste teks berita secara manual ke form di bawah." 
      });
    }
    const message = error.response?.data?.error || error.message || "Gagal mengambil konten berita.";
    res.status(500).json({ error: message, suggestion: "Coba gunakan link lain atau copy-paste isi berita manual." });
  }
});

async function startServer() {
  const vite = process.env.NODE_ENV !== "production" 
    ? await createViteServer({ server: { middlewareMode: true }, appType: "spa" })
    : null;

  if (vite) {
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    
    // Logger for production to see incoming paths
    app.use((req, res, next) => {
      console.log(`[PROD REQ] ${req.method} ${req.url}`);
      next();
    });

    // Support subfolder path for static assets
    app.use("/uji-kebijakan", express.static(distPath));
    
    // Serve index.html for all subfolder routes (SPA)
    app.get(["/uji-kebijakan", "/uji-kebijakan/*"], (req, res) => {
      console.log(`[SPA ROUTE] Serving index.html for ${req.url}`);
      res.sendFile(path.join(distPath, "index.html"));
    });

    // Fallback for root
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
