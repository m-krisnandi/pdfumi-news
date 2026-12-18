"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Loader2, CheckCircle2, AlertCircle, LogOut, Zap } from "lucide-react";

export function DashboardOperations({ locale }: { locale: string }) {
  const t = useTranslations("dashboard");
  const [loading, setLoading] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [reviewerName, setReviewerName] = useState("");

  useEffect(() => {
    setReviewerName(window.localStorage.getItem("pdfumi-reviewer-name") || "");
  }, []);

  const handleHarvestAndPublish = async () => {
    setLoading("sync");
    setFeedback(null);

    try {
      const url = "/api/cron/publish?harvest=true";
      const res = await fetch(url, {
        headers: { "x-pdfumi-admin-action": "harvest" },
      });
      const data = await res.json();

      if (data.success) {
        const title =
          data.harvestedArticle?.titles?.[locale] ||
          data.harvestedArticle?.titles?.en ||
          data.harvestedArticle?.slug ||
          "";

        if (title) {
          setFeedback({
            type: "success",
            text: `${t("feedbackSuccess")} ("${title}")`,
          });
        } else if (data.harvestReason === "missing_api_key") {
          setFeedback({
            type: "error",
            text:
              locale === "id"
                ? "GEMINI_API_KEY belum terkonfigurasi di server."
                : locale === "ja"
                  ? "サーバーにGEMINI_API_KEYが設定されていません。"
                  : "GEMINI_API_KEY is not configured on the server.",
          });
        } else if (data.harvestReason === "missing_exa_api_key") {
          setFeedback({
            type: "error",
            text:
              locale === "id"
                ? "EXA_API_KEY belum terkonfigurasi di server."
                : locale === "ja"
                  ? "サーバーにEXA_API_KEYが設定されていません。"
                  : "EXA_API_KEY is not configured on the server.",
          });
        } else if (data.harvestReason === "research_failed") {
          setFeedback({
            type: "error",
            text:
              locale === "id"
                ? "Riset Exa tidak menemukan sumber independen yang layak. Artikel tidak dibuat."
                : locale === "ja"
                  ? "Exaで利用可能な独立情報源が見つからなかったため、記事は作成されませんでした。"
                  : "Exa found no usable independent sources, so no article was created.",
          });
        } else if (data.skippedDuplicate) {
          const noDupMsg =
            locale === "id"
              ? "Semua berita RSS terbaru sudah terbit — duplikasi konten dicegah."
              : locale === "ja"
                ? "最新のRSSトピックはすべて公開済みです（重複防止）。"
                : "All current RSS stories are already published — duplicate prevented.";
          setFeedback({
            type: "success",
            text: noDupMsg,
          });
        } else if (data.dailyQuotaReached) {
          setFeedback({
            type: "success",
            text:
              locale === "id"
                ? "Kuota harian 3 artikel hari ini sudah terisi penuh."
                : locale === "ja"
                  ? "本日の3記事の公開枠はすでに埋まっています。"
                  : "Today's 3-article daily quota is already filled.",
          });
        } else {
          setFeedback({
            type: "success",
            text: t("feedbackSuccess"),
          });
        }

        // Hard refresh after brief delay so user sees feedback and table updates instantly
        setTimeout(() => {
          window.location.reload();
        }, 1200);
      } else {
        setFeedback({
          type: "error",
          text: `${t("feedbackError")}: ${data.error || ""}`,
        });
      }
    } catch (err) {
      setFeedback({
        type: "error",
        text: `${t("feedbackError")}: ${String(err)}`,
      });
    } finally {
      setLoading(null);
    }
  };

  const handleLogout = async () => {
    setLoading("logout");
    try {
      await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "logout" }),
      });
      window.location.reload();
    } catch {
      // Ignore
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          onClick={handleHarvestAndPublish}
          disabled={loading !== null}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 active:scale-95 text-white font-bold text-xs transition shadow-xs disabled:opacity-50 cursor-pointer"
        >
          {loading === "sync" ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Sintesis Riset...</span>
            </>
          ) : (
            <>
              <Zap className="h-3.5 w-3.5" />
              <span>{t("syncPublishBtn")}</span>
            </>
          )}
        </button>

        <button
          onClick={handleLogout}
          disabled={loading !== null}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-rose-500/10 hover:text-rose-600 text-zinc-500 font-semibold text-xs transition disabled:opacity-50 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>{t("logoutBtn")}</span>
        </button>
      </div>

      <div className="max-w-md rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-3">
        <label className="block space-y-1.5">
          <span className="text-[11px] font-bold text-zinc-700 dark:text-zinc-300">{t("reviewerNameLabel")}</span>
          <input
            value={reviewerName}
            onChange={(event) => {
              const value = event.target.value;
              setReviewerName(value);
              window.localStorage.setItem("pdfumi-reviewer-name", value);
            }}
            maxLength={80}
            placeholder={t("reviewerNamePlaceholder")}
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-xs text-zinc-900 dark:text-white"
          />
        </label>
        <p className="mt-1.5 text-[10px] leading-relaxed text-zinc-500">{t("reviewerNameHint")}</p>
      </div>

      {feedback && (
        <div
          className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium animate-fadeIn max-w-2xl ${
            feedback.type === "success"
              ? "bg-teal-500/10 border-teal-500/20 text-teal-700 dark:text-teal-300"
              : "bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-500" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}
    </div>
  );
}
