import { NextResponse } from "next/server";
import { articleRepository } from "@/infrastructure/repositories/json-article.repository";
import { CATEGORIES_META } from "@/domain/entities/article";
import { locales } from "@/i18n/config";

export const dynamic = "force-dynamic";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const articles = await articleRepository.getPublishedArticles();
  const baseUrl = "https://news.pdfumi.com";
  const nowIso = new Date().toISOString();

  const staticPaths = [
    { path: "", changefreq: "hourly", priority: "1.0" },
    { path: "/about", changefreq: "monthly", priority: "0.6" },
    { path: "/contact", changefreq: "monthly", priority: "0.6" },
    { path: "/editorial-guidelines", changefreq: "monthly", priority: "0.6" },
    { path: "/privacy", changefreq: "monthly", priority: "0.5" },
    { path: "/terms", changefreq: "monthly", priority: "0.5" },
  ];

  const urls: string[] = [];
  const pushUrl = (loc: string, lastmod: string, changefreq: string, priority: string) => {
    urls.push(
      `  <url>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${escapeXml(lastmod)}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`
    );
  };

  for (const loc of locales) {
    for (const sp of staticPaths) {
      pushUrl(`${baseUrl}/${loc}${sp.path}`, nowIso, sp.changefreq, sp.priority);
    }
    for (const category of Object.keys(CATEGORIES_META)) {
      pushUrl(`${baseUrl}/${loc}/${category}`, nowIso, "daily", "0.85");
    }
  }

  for (const art of articles) {
    const lastmod = new Date(art.updatedAt || art.publishedAt || art.createdAt).toISOString();
    for (const loc of locales) {
      pushUrl(`${baseUrl}/${loc}/article/${art.slug}`, lastmod, "daily", "0.8");
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Content-Length": String(Buffer.byteLength(xml, "utf8")),
      "Cache-Control": "public, max-age=300, s-maxage=300",
    },
  });
}
