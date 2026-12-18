import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { ArrowLeft, ExternalLink, ShieldCheck } from "lucide-react";
import { setRequestLocale } from "next-intl/server";
import { verifyAdminSessionToken } from "@/lib/admin-auth";
import { articleRepository } from "@/infrastructure/repositories/json-article.repository";
import { CATEGORIES_META } from "@/domain/entities/article";
import { Locale } from "@/i18n/config";
import { Link } from "@/i18n/navigation";
import { EditorialReviewActions } from "@/components/EditorialReviewActions";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Editorial Article Review — Pdfumi News",
  robots: { index: false, follow: false },
};

export default async function AdminArticleReviewPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  const session = (await cookies()).get("pdfumi_admin_session")?.value;
  if (!verifyAdminSessionToken(session)) notFound();

  const articles = await articleRepository.getAllArticles();
  const article = articles.find((item) => item.id === id);
  if (!article) notFound();

  const content = article.translations[locale as Locale] || article.translations.en;
  const category = CATEGORIES_META[article.category];
  const categoryName = category?.name[locale as Locale] || category?.name.en || article.category;
  const backLabel = locale === "id" ? "Kembali ke Dashboard" : locale === "ja" ? "ダッシュボードへ戻る" : "Back to Dashboard";
  const reviewLabel = locale === "id" ? "Review Editorial" : locale === "ja" ? "編集レビュー" : "Editorial Review";
  const sourceLabel = locale === "id" ? "Sumber untuk diperiksa" : locale === "ja" ? "確認する情報源" : "Sources to inspect";

  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-4">
        <Link href="/admin" className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-teal-600">
          <ArrowLeft className="h-3.5 w-3.5" />
          {backLabel}
        </Link>
        <span className="rounded-full bg-amber-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
          {reviewLabel} · {article.status}
        </span>
      </div>

      <header className="space-y-4">
        <div className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">{categoryName}</div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-4xl font-extrabold leading-tight text-zinc-900 dark:text-white">
          {content.title}
        </h1>
        <p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-300">{content.summary}</p>
        {article.editorialReview && (
          <p className="text-xs text-emerald-600 dark:text-emerald-400">
            Reviewed by {article.editorialReview.reviewerName} at {article.editorialReview.reviewedAt}
          </p>
        )}
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4">
          <EditorialReviewActions
            articleId={article.id}
            status={article.status}
            hasReview={Boolean(article.editorialReview)}
            locale={locale}
            showReviewerInput
          />
        </div>
      </header>

      <article className="space-y-5 text-sm sm:text-base leading-relaxed text-zinc-800 dark:text-zinc-200">
        {content.content.split(/\r?\n/).map((rawLine, index) => {
          const line = rawLine.trim();
          if (!line) return null;
          if (line.startsWith("### ")) {
            return (
              <h2 key={index} className="pt-4 font-[family-name:var(--font-display)] text-xl font-bold text-zinc-900 dark:text-white">
                {line.slice(4).trim()}
              </h2>
            );
          }
          return <p key={index}>{line}</p>;
        })}
      </article>

      <section className="rounded-2xl border border-teal-500/20 bg-teal-500/5 p-5 space-y-3">
        <h2 className="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-white">
          <ShieldCheck className="h-4 w-4 text-teal-600" />
          {sourceLabel}
        </h2>
        <div className="space-y-2">
          {article.sources.map((source) => (
            <a
              key={source.url}
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start justify-between gap-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 text-xs hover:border-teal-500/40"
            >
              <span>
                <span className="block font-semibold text-zinc-900 dark:text-white">{source.name}</span>
                <span className="text-zinc-500">{source.publisher}</span>
              </span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
