import { setRequestLocale } from "next-intl/server";
import { BookCheck } from "lucide-react";

export default async function EditorialGuidelinesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const isJa = locale === "ja";
  const isId = locale === "id";

  return (
    <article className="max-w-3xl mx-auto space-y-8 py-6 sm:py-10">
      <header className="border-b border-zinc-200 dark:border-zinc-800 pb-6 space-y-3">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/10 px-3 py-1 text-xs font-bold text-teal-600 dark:text-teal-400">
          <BookCheck className="h-3.5 w-3.5" />
          <span>{isJa ? "報道倫理基準" : isId ? "Standar Jurnalistik" : "Editorial Code of Ethics"}</span>
        </div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-black tracking-tight text-zinc-900 dark:text-white">
          {isJa ? "編集方針とファクトチェック基準" : isId ? "Pedoman Editorial & Kode Etik Berita" : "Editorial Guidelines & Fact-Checking Standards"}
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
          {isJa
            ? "Pdfumi Global Newsは、正確性、客観性、著作権遵守を最優先とし、読者に信頼できる国際報道を提供します。"
            : isId
            ? "Pdfumi Global News berpedoman pada asas jurnalisme berimbang, independen, dan anti-misinformasi dalam setiap pemberitaan."
            : "Pdfumi Global News adheres to strict journalistic standards prioritizing accuracy, transparency, and peer-reviewed corroboration."}
        </p>
      </header>

      <div className="space-y-6 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
            {isJa ? "1. 一次情報源の厳格な検証と出典明記" : isId ? "1. Verifikasi Fakta & Atribusi Sumber Primer" : "1. Strict Fact Verification & Primary Attribution"}
          </h2>
          <p>
            {isJa
              ? "すべての記事は、BBC News、ScienceDaily、Ars Technica、Natureなど検証済みの国際報道機関および学術メディアの一次資料に基づき事実確認を行い、すべての出典URLを明記して読者が原文を確認できるようにしています。"
              : isId
              ? "Setiap berita melalui verifikasi fakta dari media internasional dan portal sains kredibel (seperti BBC News, ScienceDaily, Ars Technica, dan Nature), disertai tautan rujukan langsung agar pembaca dapat menelusuri sumber primer secara terbuka."
              : "Every report undergoes factual verification against reputable international news and scientific sources (including BBC News, ScienceDaily, Ars Technica, and Nature), with direct source attribution links provided for reader verification."}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
            {isJa ? "2. 学術的根拠の明記（E-E-A-T）" : isId ? "2. Penguatan Bukti Empiris (E-E-A-T)" : "2. Peer-Reviewed Empirical Evidence"}
          </h2>
          <p>
            {isJa
              ? "科学、健康、技術分野の報道では、研究機関や査読済み学術誌（Nature、The Lancet、IEEE等）の発表データのみを根拠とし、根拠のない数値や研究の捏造を厳格に禁止しています。"
              : isId
              ? "Dalam liputan sains, teknologi, dan kesehatan, referensi studi hanya dicantumkan apabila benar-benar bersumber dari riset universitas atau jurnal ilmiah terverifikasi (Nature, The Lancet, IEEE) tanpa klaim yang dibuat-buat."
              : "For scientific and medical reports, study citations are strictly anchored to verified university research or peer-reviewed literature reported in the source documentation."}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
            {isJa ? "3. 訂正と透明性のポリシー" : isId ? "3. Kebijakan Koreksi & Hak Jawab" : "3. Corrections and Transparency Policy"}
          </h2>
          <p>
            {isJa
              ? "報道内容に誤りや最新の修正事項が発生した場合は、速やかに記事上部または末尾に訂正内容を明記し、読者への透明性を維持します。"
              : isId
              ? "Apabila ditemukan kekeliruan data atau ralat rilis, redaksi akan memperbarui artikel disertai catatan koreksi yang jelas dan transparan bagi publik."
              : "Prompt corrections will be transparently noted on updated articles whenever factual inaccuracies are identified."}
          </p>
        </section>
      </div>
    </article>
  );
}
