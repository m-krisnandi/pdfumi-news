import type { Article } from "../domain/entities/article";

const STOPWORDS = new Set([
  "the",
  "a",
  "an",
  "in",
  "on",
  "of",
  "for",
  "to",
  "and",
  "with",
  "by",
  "at",
  "from",
  "as",
  "into",
  "across",
  "over",
  "di",
  "dan",
  "yang",
  "pada",
  "untuk",
  "ke",
  "dari",
  "dalam",
  "dengan",
]);

export function normalizeText(text: string): string {
  return (text || "")
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeSourceUrl(url: string): string | null {
  const raw = (url || "").trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    const pathname = parsed.pathname.replace(/\/+$/, "") || "/";
    // Ignore bare homepage/section landing URLs (e.g. https://reuters.com/)
    if (pathname === "/") return null;
    // Strip tracking parameters while preserving meaningful query params if any
    const cleanParams = new URLSearchParams();
    for (const [k, v] of parsed.searchParams.entries()) {
      const lower = k.toLowerCase();
      if (
        lower.startsWith("utm_") ||
        lower.startsWith("at_") ||
        lower === "fbclid" ||
        lower === "gclid" ||
        lower === "ref" ||
        lower.startsWith("mc_")
      ) {
        continue;
      }
      cleanParams.set(k, v);
    }
    const qs = cleanParams.toString();
    return `${host}${pathname}${qs ? `?${qs}` : ""}`;
  } catch {
    return null;
  }
}

export function stripTimestampSlugSuffix(slug: string): string {
  // Strip base36 timestamp suffixes like -mwxj5ksk without touching real words or years
  return (slug || "")
    .toLowerCase()
    .replace(/-(?=[a-z0-9]*\d)(?=[a-z0-9]*[a-z])[a-z0-9]{7,9}$/, "");
}

export function extractSignificantTokens(text: string): Set<string> {
  const normalized = normalizeText(text);
  if (!normalized) return new Set();
  const tokens = normalized
    .split(" ")
    .filter((w) => w.length > 1 && !STOPWORDS.has(w));
  return new Set(tokens);
}

export function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const token of a) {
    if (b.has(token)) intersection++;
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export interface TopicLike {
  slug?: string;
  sourceUrls?: string[];
  translations: {
    en: { title: string; summary: string };
    id: { title: string; summary: string };
    ja: { title: string; summary: string };
  };
}

function getArticleSourceUrls(article: Article): Set<string> {
  const urls = new Set<string>();
  for (const src of article.sources || []) {
    const norm = normalizeSourceUrl(src.url);
    if (norm) urls.add(norm);
  }
  return urls;
}

export function isSameOrDuplicateTopic(candidate: TopicLike, existing: Article): boolean {
  // 0. Exact normalized source URL match (catches identical story URLs even if rewritten)
  if (candidate.sourceUrls && candidate.sourceUrls.length > 0) {
    const existingUrls = getArticleSourceUrls(existing);
    for (const rawUrl of candidate.sourceUrls) {
      const norm = normalizeSourceUrl(rawUrl);
      if (norm && existingUrls.has(norm)) {
        return true;
      }
    }
  }

  // 1. Canonical slug match (including timestamp-stripped slug)
  if (candidate.slug) {
    const cSlug = candidate.slug.toLowerCase();
    const eSlug = existing.slug.toLowerCase();
    if (cSlug === eSlug) return true;
    const cBase = stripTimestampSlugSuffix(cSlug);
    const eBase = stripTimestampSlugSuffix(eSlug);
    if (cBase && eBase && cBase === eBase) return true;
  }

  // 2. Exact normalized title or summary match in EN, ID, or JA
  const locales = ["en", "id", "ja"] as const;
  for (const loc of locales) {
    const cTitle = normalizeText(candidate.translations[loc]?.title || "");
    const eTitle = normalizeText(existing.translations[loc]?.title || "");
    if (cTitle && eTitle && cTitle === eTitle) {
      return true;
    }

    const cSummary = normalizeText(candidate.translations[loc]?.summary || "");
    const eSummary = normalizeText(existing.translations[loc]?.summary || "");
    if (cSummary && eSummary && cSummary === eSummary) {
      return true;
    }
  }

  // 3. Semantic token overlap (catches rewritten/re-titled duplicates of the same story)
  const enTitleSim = jaccardSimilarity(
    extractSignificantTokens(candidate.translations.en?.title || ""),
    extractSignificantTokens(existing.translations.en?.title || "")
  );
  if (enTitleSim >= 0.55) return true;

  const idTitleSim = jaccardSimilarity(
    extractSignificantTokens(candidate.translations.id?.title || ""),
    extractSignificantTokens(existing.translations.id?.title || "")
  );
  if (idTitleSim >= 0.55) return true;

  const enSummarySim = jaccardSimilarity(
    extractSignificantTokens(candidate.translations.en?.summary || ""),
    extractSignificantTokens(existing.translations.en?.summary || "")
  );
  if (enSummarySim >= 0.6) return true;

  return false;
}

export function findDuplicateArticle(
  candidate: TopicLike,
  existingArticles: Article[]
): Article | undefined {
  return existingArticles.find((existing) => isSameOrDuplicateTopic(candidate, existing));
}

export function deduplicateArticles(articles: Article[]): Article[] {
  // Prefer canonical non-timestamped slugs, published status, and higher viewCount
  const ranked = [...articles].sort((a, b) => {
    const aHasTs = a.slug !== stripTimestampSlugSuffix(a.slug) ? 1 : 0;
    const bHasTs = b.slug !== stripTimestampSlugSuffix(b.slug) ? 1 : 0;
    if (aHasTs !== bHasTs) return aHasTs - bHasTs;

    const aPub = a.status === "published" ? 0 : 1;
    const bPub = b.status === "published" ? 0 : 1;
    if (aPub !== bPub) return aPub - bPub;

    const aViews = a.viewCount || 0;
    const bViews = b.viewCount || 0;
    if (aViews !== bViews) return bViews - aViews;

    const dateA = new Date(a.publishedAt || a.createdAt).getTime();
    const dateB = new Date(b.publishedAt || b.createdAt).getTime();
    return dateB - dateA;
  });

  const unique: Article[] = [];
  for (const item of ranked) {
    const candidate: TopicLike = {
      ...item,
      sourceUrls: (item.sources || []).map((s) => s.url).filter(Boolean),
    };
    const dup = findDuplicateArticle(candidate, unique);
    if (dup) {
      // Preserve accumulated real views if any
      dup.viewCount = (dup.viewCount || 0) + (item.viewCount || 0);
      continue;
    }
    unique.push({ ...item });
  }

  return unique.sort((a, b) => {
    const dateA = new Date(a.publishedAt || a.createdAt).getTime();
    const dateB = new Date(b.publishedAt || b.createdAt).getTime();
    return dateB - dateA;
  });
}
