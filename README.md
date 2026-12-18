# Pdfumi Global News (`news.pdfumi.com`)

Portal berita global multibahasa (**Bahasa Indonesia, English, 日本語**) berkinerja tinggi yang dibangun dengan **Clean Architecture**, prinsip **SOLID**, dan standar transformatif multi-sumber (100% aman hak cipta, legal, dan patuh standar Google E-E-A-T).

---

## 🌟 Fitur Utama

1. **Multibahasa Penuh (i18n)**:
   - Bahasa Indonesia (`/id`), Global English (`/en`), dan 日本語 (`/ja`).
   - Tag `hreflang` otomatis dan kanonikal untuk mencegah penalti duplikat konten.
2. **Riset Multi-Sumber Berbantuan Exa**:
   - Setiap kandidat berita RSS ditelusuri kembali melalui Exa `/search` dengan *highlights* untuk mencari sumber independen dan konteks primer.
   - Artikel baru tidak dibuat jika tidak ada sumber independen yang dapat digunakan; sumber yang ditemukan diteruskan ke Gemini dan dicantumkan pada artikel.
   - Kotak transparansi atribusi sumber (*Source Verification Box*). Skor kredibilitas hanya ditampilkan jika tersedia, bukan dibuat dari peringkat pencarian.
   - Kotak rujukan riset ilmiah (*Peer-Reviewed Study*) dan perenungan hikmah/dalil kontekstual.
3. **Desain Swiss Minimalist (UI UX Pro Max)**:
   - Tipografi editorial berbobot, ramah mobile, kontras tinggi WCAG.
   - Tata letak stabil (*Zero Cumulative Layout Shift / CLS < 0.1*).
4. **Google AdSense Ready**:
   - Wadah iklan responsif dengan rasio aspek tereservasi (*anti-CLS*).
   - Terintegrasi dengan root domain `pdfumi.com`.
5. **Draft & Review Editorial**:
   - Artikel hasil riset selalu disimpan sebagai **draft privat**, tidak langsung tayang atau diterbitkan oleh cron.
   - Admin dapat membaca preview privat, memeriksa sumber, menyetujui artikel dengan nama reviewer, atau mengembalikannya ke draft.
   - Slot referensi pembaca: **Morning Briefing** (07:00 WIB), **Lunchtime Digest** (12:00 WIB), dan **Evening Deep Dive** (19:00 WIB).
   - Webhook scheduler/harvester: `GET /api/cron/publish` dengan Bearer `CRON_SECRET` atau sesi admin yang valid.
6. **SEO & Google News Ready**:
   - Otomatis menghasilkan sitemap XML (`/sitemap.xml`) dan `robots.txt`.
   - Schema JSON-LD `NewsArticle` terstruktur di setiap artikel.

---

## 🏛️ Arsitektur Sistem (Clean Architecture & SOLID)

```
pdfumi-news/
├── src/
│   ├── domain/                  # Enterprise Business Rules (Independent of Frameworks)
│   │   ├── entities/            # Article, SourceReference, ResearchCitation, Categories
│   │   └── repositories/        # IArticleRepository interface
│   ├── application/             # Application Business Rules (Use Cases)
│   │   └── use-cases/           # GetNewsUseCase, PublishSchedulerUseCase
│   ├── infrastructure/          # Interface Adapters & External Frameworks
│   │   ├── data/                # Seed articles & JSON storage
│   │   └── repositories/        # JsonArticleRepository (implementing IArticleRepository)
│   ├── i18n/                    # Routing, detection, and navigation for id, en, ja
│   ├── components/              # UI UX Pro Max reusable components
│   └── app/                     # Next.js 16.4.6 App Router & API routes
│       ├── [locale]/            # Dynamic locale routing
│       │   ├── page.tsx         # Homepage
│       │   ├── [category]/      # Category archives
│       │   └── article/[slug]/  # Article Reader + JSON-LD
│       ├── api/cron/publish/    # Scheduled publishing webhook
│       ├── sitemap.ts           # Google News & standard sitemap
│       ├── robots.ts
│       └── proxy.ts             # Next.js 16 Proxy Middleware
├── messages/                    # Translations (id.json, en.json, ja.json)
├── deploy/                      # Nginx reverse proxy configuration
├── Dockerfile                   # Multi-stage standalone build
└── docker-compose.yml           # VPS container deployment (Port 3008)
```

---

## 🚀 Menjalankan Secara Lokal (Development)

```bash
cd pdfumi-news
npm install
cp .env.example .env.local
# Isi EXA_API_KEY, GEMINI_API_KEY, dan kredensial admin di .env.local
npm run dev
```

`.env.local` sudah diabaikan Git. Jangan memasukkan API key ke source code atau mengunggahnya ke repository. Untuk produksi Docker Compose, gunakan file `.env` di VPS atau environment variable pada shell deployment karena Compose membaca variabel substitusi dari `.env`/shell, bukan dari `.env.local`.

Container berjalan non-root sebagai `${HOST_UID:-1000}:${HOST_GID:-1001}` agar bind-mount `src/infrastructure/data` tetap dapat ditulis oleh proses penyimpanan artikel. Sesuaikan `HOST_UID` dan `HOST_GID` di `.env` dengan pemilik direktori data pada host. Kegagalan persistensi sekarang dilempar sebagai error agar tidak pernah dilaporkan sebagai artikel yang berhasil dibuat.

Alur riset artikel baru: **RSS → Exa `/search` (`objective` + `contents.highlights`) → filter sumber independen → Gemini → draft privat → preview dan persetujuan editor → publikasi dengan atribusi 2–3 sumber**. Exa membantu pengumpulan bukti, tetapi artikel tetap memerlukan pemeriksaan fakta dan review editor sebelum publikasi. Persetujuan dicatat melalui `POST /api/admin/articles/[id]` dan tidak tersedia tanpa sesi admin.

Buka peramban di:
- **Indonesia**: [http://localhost:3008/id](http://localhost:3008/id)
- **English**: [http://localhost:3008/en](http://localhost:3008/en)
- **日本語**: [http://localhost:3008/ja](http://localhost:3008/ja)

Untuk build produksi:
```bash
npm run build
npm start
```

---

## 🌐 Panduan Deployment ke VPS (`43.134.26.73`)

Sesuai dengan *End-to-End VPS Deployment Guide*:

### 1. Salin Proyek ke VPS
```bash
# Dari komputer lokal
rsync -avz --exclude 'node_modules' --exclude '.next' ./pdfumi-news ubuntu@43.134.26.73:/var/www/
```

### 2. Jalankan Container Docker di VPS
```bash
ssh ubuntu@43.134.26.73
cd /var/www/pdfumi-news
docker compose up -d --build
```

Container berjalan di port internal `127.0.0.1:3008`.

### 3. Konfigurasi Nginx di VPS Host
Salin konfigurasi Nginx:
```bash
sudo cp /var/www/pdfumi-news/deploy/news.pdfumi.com.conf /etc/nginx/sites-available/news.pdfumi.com
sudo ln -s /etc/nginx/sites-available/news.pdfumi.com /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 4. Pasang Sertifikat SSL (Let's Encrypt Certbot)
*Pastikan DNS record A `news.pdfumi.com` sudah diarahkan ke IP `43.134.26.73` terlebih dahulu di Cloudflare / registrar domain Anda:*
```bash
sudo certbot --nginx -d news.pdfumi.com
```

### 5. Setup Cron Job Scheduler di VPS
Jadwalkan eksekusi publikasi otomatis setiap jam:
```bash
# Buka crontab
crontab -e

# Tambahkan baris ini (mengecek setiap jam di menit ke-0).
# File .env di VPS harus berisi CRON_SECRET yang kuat dan tidak dibagikan.
0 * * * * cd /var/www/pdfumi-news && . ./.env && curl -s -H "Authorization: Bearer $CRON_SECRET" "http://127.0.0.1:3008/api/cron/publish?harvest=true" > /dev/null 2>&1
```
