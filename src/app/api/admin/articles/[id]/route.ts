import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyAdminSessionToken } from "@/lib/admin-auth";
import { articleRepository } from "@/infrastructure/repositories/json-article.repository";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (request.headers.get("x-pdfumi-admin-action") !== "review") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const session = (await cookies()).get("pdfumi_admin_session")?.value;
  if (!verifyAdminSessionToken(session)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  let body: { action?: string; reviewerName?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const action = body.action;
  if (action !== "approve" && action !== "draft") {
    return NextResponse.json({ error: "Invalid editorial action" }, { status: 400 });
  }

  const reviewerName = (body.reviewerName || "").trim().slice(0, 80);
  if (action === "approve" && reviewerName.length < 2) {
    return NextResponse.json(
      { error: "A reviewer name is required before publishing" },
      { status: 400 }
    );
  }

  const articles = await articleRepository.getAllArticles();
  const article = articles.find((item) => item.id === id);
  if (!article) {
    return NextResponse.json({ error: "Article not found" }, { status: 404 });
  }

  const now = new Date().toISOString();
  if (action === "draft") {
    article.status = "draft";
    article.publishedAt = undefined;
    article.editorialReview = undefined;
  } else {
    article.status = "published";
    article.publishedAt = article.publishedAt || now;
    article.editorialReview = {
      reviewerName,
      reviewedAt: now,
    };
  }
  article.updatedAt = now;

  await articleRepository.saveArticle(article);

  return NextResponse.json({
    success: true,
    article: {
      id: article.id,
      slug: article.slug,
      status: article.status,
      publishedAt: article.publishedAt,
      editorialReview: article.editorialReview,
    },
  });
}
