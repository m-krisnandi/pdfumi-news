import { Locale } from "@/i18n/config";
import { FileText, Award, Layers, FileSpreadsheet, ArrowUpRight, Sparkles } from "lucide-react";

interface ToolItem {
  slug: string;
  label: string;
  desc: string;
  icon: typeof FileText;
}

const COPY: Record<
  Locale,
  {
    eyebrow: string;
    heading: string;
    subtitle: string;
    ctaAll: string;
    tools: ToolItem[];
  }
> = {
  id: {
    eyebrow: "PDFumi Document Suite",
    heading: "Butuh Olah Dokumen Kerja & Usaha Lebih Cepat?",
    subtitle:
      "Buat kwitansi resmi, sertifikat massal ber-QR, atau gabungkan & konversi file PDF langsung dari browser tanpa ribet.",
    ctaAll: "Lihat Semua Alat",
    tools: [
      {
        slug: "kwitansi",
        label: "Buat Kwitansi PDF",
        desc: "Format resmi + terbilang otomatis",
        icon: FileSpreadsheet,
      },
      {
        slug: "sertifikat",
        label: "Buat Sertifikat QR",
        desc: "Cetak massal + verifikasi QR",
        icon: Award,
      },
      {
        slug: "merge-pdf",
        label: "Gabung PDF",
        desc: "Satukan beberapa dokumen instan",
        icon: Layers,
      },
      {
        slug: "pdf-to-word",
        label: "PDF ke Word",
        desc: "Ubah PDF ke DOCX rapi siap edit",
        icon: FileText,
      },
    ],
  },
  en: {
    eyebrow: "PDFumi Document Suite",
    heading: "Need to Create Receipts, Certificates, or Edit PDFs Fast?",
    subtitle:
      "Generate official receipts, bulk QR-verified certificates, or merge and convert PDFs right from your browser.",
    ctaAll: "Explore All Tools",
    tools: [
      {
        slug: "kwitansi",
        label: "Receipt Maker",
        desc: "Instant print-ready PDF receipts",
        icon: FileSpreadsheet,
      },
      {
        slug: "sertifikat",
        label: "Certificate Generator",
        desc: "Bulk issue with QR verification",
        icon: Award,
      },
      {
        slug: "merge-pdf",
        label: "Merge PDF",
        desc: "Combine multiple files cleanly",
        icon: Layers,
      },
      {
        slug: "pdf-to-word",
        label: "PDF to Word",
        desc: "Convert PDF to editable DOCX",
        icon: FileText,
      },
    ],
  },
  ja: {
    eyebrow: "PDFumi ドキュメントツール",
    heading: "領収書・証明書作成やPDF編集をブラウザで手軽に",
    subtitle:
      "公式領収書、QR認証付き証明書の一括発行、PDFの結合やWord変換をオンラインですぐに処理できます。",
    ctaAll: "すべてのツールを見る",
    tools: [
      {
        slug: "kwitansi",
        label: "領収書作成 PDF",
        desc: "公式フォーマットを即時出力",
        icon: FileSpreadsheet,
      },
      {
        slug: "sertifikat",
        label: "QR証明書作成",
        desc: "一括発行とQR検証に対応",
        icon: Award,
      },
      {
        slug: "merge-pdf",
        label: "PDF結合",
        desc: "複数ファイルを1つに整理",
        icon: Layers,
      },
      {
        slug: "pdf-to-word",
        label: "PDFをWordへ変換",
        desc: "編集可能なDOCXへ高速変換",
        icon: FileText,
      },
    ],
  },
};

export function PdfumiToolsBanner({ locale }: { locale: Locale }) {
  const c = COPY[locale] || COPY.en;
  const utm = "utm_source=news.pdfumi.com&utm_medium=article_cta";

  return (
    <aside
      aria-label={c.eyebrow}
      className="my-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-gradient-to-br from-zinc-50 via-white to-teal-50/50 dark:from-zinc-900 dark:via-zinc-950 dark:to-teal-950/20 p-5 sm:p-6 shadow-2xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div className="space-y-1 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{c.eyebrow}</span>
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-zinc-900 dark:text-white tracking-tight">
            {c.heading}
          </h3>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {c.subtitle}
          </p>
        </div>

        <a
          href={`https://pdfumi.com/${locale}?${utm}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white px-3.5 py-2 text-xs font-bold transition shadow-xs shrink-0"
        >
          <span>{c.ctaAll}</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {c.tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <a
              key={tool.slug}
              href={`https://pdfumi.com/${locale}/tools/${tool.slug}?${utm}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start gap-2.5 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-3 hover:border-teal-500/50 hover:shadow-xs transition"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 group-hover:bg-teal-600 group-hover:text-white transition">
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-zinc-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 truncate">
                  {tool.label}
                </div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-snug mt-0.5">
                  {tool.desc}
                </div>
              </div>
            </a>
          );
        })}
      </div>
    </aside>
  );
}
