import { NextResponse } from "next/server";
import crypto from "crypto";
import { cookies } from "next/headers";
import { verifyAdminSessionToken } from "@/lib/admin-auth";
import { articleRepository } from "@/infrastructure/repositories/json-article.repository";
import { PublishSchedulerUseCase, PUBLISHING_SLOTS } from "@/application/use-cases/publish-scheduler.usecase";
import { HarvestResult, NewsHarvesterService } from "@/application/services/news-harvester.service";

function getExpectedCronKey(): string {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("CRON_SECRET must be configured in production");
    }
    return "pdfumi-news-dev-cron-2026";
  }
  return secret;
}

function verifyCronKey(incomingKey: string | null): boolean {
  if (!incomingKey) return false;
  try {
    const expected = getExpectedCronKey();
    const incBuf = Buffer.from(incomingKey.trim(), "utf-8");
    const expBuf = Buffer.from(expected.trim(), "utf-8");
    if (incBuf.length !== expBuf.length) return false;
    return crypto.timingSafeEqual(incBuf, expBuf);
  } catch {
    return false;
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const authHeader = request.headers.get("authorization");
  const bearerKey = authHeader?.startsWith("Bearer ") ? authHeader.substring(7) : null;
  const authKey = bearerKey || searchParams.get("key");

  const isAdminAction = request.headers.get("x-pdfumi-admin-action") === "harvest";
  const adminSession = isAdminAction
    ? (await cookies()).get("pdfumi_admin_session")?.value
    : null;
  const hasAdminSession = verifyAdminSessionToken(adminSession);

  if (!hasAdminSession && !verifyCronKey(authKey)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const doHarvest = searchParams.get("harvest") === "true";
  const doForce = searchParams.get("force") === "true";
  const publishImmediately = searchParams.get("publishNow") === "true";

  let harvestResult: HarvestResult | null = null;
  if (doHarvest) {
    const harvester = new NewsHarvesterService(articleRepository);
    harvestResult = await harvester.harvestWithStatus({
      publishImmediately,
      bypassDailyLimit: publishImmediately,
    });
  }

  const scheduler = new PublishSchedulerUseCase(articleRepository);
  const result = await scheduler.execute({ force: doForce });

  const allArticles = await articleRepository.getAllArticles();
  const scheduledCount = allArticles.filter((a) => a.status === "scheduled").length;
  const harvestedArticle = harvestResult?.article ?? null;
  const dailyQuotaReached = harvestResult?.reason === "daily_quota_reached";
  const skippedDuplicate = harvestResult?.reason === "no_candidate";

  let message = `Scheduler executed successfully. ${result.publishedCount} article(s) published.`;
  if (dailyQuotaReached) {
    message = `Scheduler executed (${result.publishedCount} published). Daily quota (${harvestResult?.dailyCount}/${harvestResult?.dailyLimit}) already filled for today.`;
  } else if (skippedDuplicate) {
    message = `Scheduler executed (${result.publishedCount} published). No new unique RSS stories found; duplicates skipped.`;
  } else if (harvestResult?.reason === "missing_api_key") {
    message = `Scheduler executed (${result.publishedCount} published). Harvest skipped: GEMINI_API_KEY not configured.`;
  } else if (harvestResult?.reason === "missing_exa_api_key") {
    message = `Scheduler executed (${result.publishedCount} published). Harvest skipped: EXA_API_KEY not configured.`;
  } else if (harvestResult?.reason === "research_failed") {
    message = `Scheduler executed (${result.publishedCount} published). No usable independent Exa research was found; article creation was skipped.`;
  } else if (harvestResult?.reason === "synthesis_failed") {
    message = `Scheduler executed (${result.publishedCount} published). Live RSS synthesis failed temporarily.`;
  } else if (harvestedArticle) {
    message = `Scheduler executed (${result.publishedCount} published). Draft created: "${harvestedArticle.translations.en.title}". Editorial approval is required before publication.`;
  }

  return NextResponse.json({
    success: true,
    message,
    timestamp: new Date().toISOString(),
    slots: PUBLISHING_SLOTS,
    result,
    dailyQuotaReached,
    skippedDuplicate,
    harvestReason: harvestResult?.reason ?? null,
    dailyCount: harvestResult?.dailyCount ?? null,
    dailyLimit: harvestResult?.dailyLimit ?? PUBLISHING_SLOTS.length,
    harvestedArticle: harvestedArticle
      ? {
          slug: harvestedArticle.slug,
          status: harvestedArticle.status,
          scheduledAt: harvestedArticle.scheduledAt,
          sourceCount: harvestedArticle.sources.length,
          titles: {
            en: harvestedArticle.translations.en.title,
            id: harvestedArticle.translations.id.title,
            ja: harvestedArticle.translations.ja.title,
          },
        }
      : null,
    totalArticles: allArticles.length,
    scheduledCount,
  });
}
