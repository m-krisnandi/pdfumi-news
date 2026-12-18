"use client";

import { useEffect, useState } from "react";
import { Archive, CheckCircle2, Loader2 } from "lucide-react";
import type { PublicationStatus } from "@/domain/entities/article";

const REVIEWER_STORAGE_KEY = "pdfumi-reviewer-name";

export function EditorialReviewActions({
  articleId,
  status,
  hasReview,
  locale,
  showReviewerInput = false,
}: {
  articleId: string;
  status: PublicationStatus;
  hasReview: boolean;
  locale: string;
  showReviewerInput?: boolean;
}) {
  const [reviewerName, setReviewerName] = useState("");
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setReviewerName(window.localStorage.getItem(REVIEWER_STORAGE_KEY) || "");
  }, []);

  const updateReviewerName = (value: string) => {
    setReviewerName(value);
    window.localStorage.setItem(REVIEWER_STORAGE_KEY, value);
  };

  const runAction = async (action: "approve" | "draft") => {
    setError(null);
    const currentName = reviewerName.trim() || window.localStorage.getItem(REVIEWER_STORAGE_KEY)?.trim() || "";
    if (action === "approve" && currentName.length < 2) {
      setError(
        locale === "id"
          ? "Isi nama reviewer di bagian atas dashboard terlebih dahulu."
          : locale === "ja"
            ? "先にダッシュボード上部でレビュー担当者名を入力してください。"
            : "Enter the reviewer name at the top of the dashboard first."
      );
      return;
    }

    setLoading(action);
    try {
      const response = await fetch(`/api/admin/articles/${encodeURIComponent(articleId)}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-pdfumi-admin-action": "review",
        },
        body: JSON.stringify({ action, reviewerName: currentName }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || "Editorial action failed");
      }
      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setLoading(null);
    }
  };

  const approveLabel =
    status === "draft"
      ? locale === "id"
        ? "Setujui & Terbitkan"
        : locale === "ja"
          ? "承認して公開"
          : "Approve & Publish"
      : hasReview
        ? locale === "id"
          ? "Perbarui Review"
          : locale === "ja"
            ? "レビュー更新"
            : "Update Review"
        : locale === "id"
          ? "Tandai Sudah Direview"
          : locale === "ja"
            ? "レビュー済みにする"
            : "Mark Reviewed";

  return (
    <div className="space-y-1.5">
      {showReviewerInput && (
        <label className="block text-left">
          <span className="mb-1 block text-[10px] font-semibold text-zinc-500">
          {locale === "id" ? "Nama reviewer" : locale === "ja" ? "レビュー担当者" : "Reviewer name"}
          </span>
          <input
            value={reviewerName}
            onChange={(event) => updateReviewerName(event.target.value)}
            maxLength={80}
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-900 dark:text-white"
            placeholder={locale === "id" ? "Nama editor yang membaca artikel" : locale === "ja" ? "記事を確認した編集者名" : "Editor who read the article"}
          />
        </label>
      )}

      <div className="flex flex-wrap items-center justify-end gap-1.5">
        <button
          type="button"
          onClick={() => runAction("approve")}
          disabled={loading !== null}
          className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/10 px-2 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 disabled:opacity-50 cursor-pointer"
        >
          {loading === "approve" ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle2 className="h-3 w-3" />}
          <span>{approveLabel}</span>
        </button>

        {status === "published" && (
          <button
            type="button"
            onClick={() => runAction("draft")}
            disabled={loading !== null}
            className="inline-flex items-center gap-1 rounded-lg bg-amber-500/10 px-2 py-1 text-[10px] font-bold text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 disabled:opacity-50 cursor-pointer"
          >
            {loading === "draft" ? <Loader2 className="h-3 w-3 animate-spin" /> : <Archive className="h-3 w-3" />}
            <span>{locale === "id" ? "Draftkan" : locale === "ja" ? "下書きに戻す" : "Move to Draft"}</span>
          </button>
        )}
      </div>

      {error && <p className="max-w-xs text-right text-[10px] text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  );
}
