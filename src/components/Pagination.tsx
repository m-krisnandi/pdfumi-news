import { Link } from "@/i18n/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  basePath?: string;
  prevText: string;
  nextText: string;
  pageText?: string;
  ofText?: string;
}

type PageItem = number | "ellipsis-left" | "ellipsis-right";

function getVisiblePages(currentPage: number, totalPages: number): PageItem[] {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: PageItem[] = [1];

  let start: number;
  let end: number;

  if (currentPage <= 3) {
    start = 2;
    end = 4;
  } else if (currentPage >= totalPages - 2) {
    start = totalPages - 3;
    end = totalPages - 1;
  } else {
    start = currentPage - 1;
    end = currentPage + 1;
  }

  if (start > 2) {
    pages.push("ellipsis-left");
  }

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  if (end < totalPages - 1) {
    pages.push("ellipsis-right");
  }

  pages.push(totalPages);
  return pages;
}

export function Pagination({
  currentPage,
  totalPages,
  basePath = "",
  prevText,
  nextText,
  pageText = "Page",
  ofText = "of",
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const safeCurrent = Math.min(Math.max(1, currentPage), totalPages);

  const getPageUrl = (page: number) => {
    const prefix = basePath ? basePath : "";
    return page === 1 ? (prefix ? prefix : "/") : `${prefix}?page=${page}`;
  };

  const visiblePages = getVisiblePages(safeCurrent, totalPages);

  return (
    <nav
      aria-label="Pagination Navigation"
      className="w-full max-w-full flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 pt-6 sm:pt-8 border-t border-zinc-200 dark:border-zinc-800"
    >
      <div className="text-xs text-zinc-500 font-medium order-2 sm:order-1">
        <span>{pageText} </span>
        <span className="font-bold text-zinc-900 dark:text-white">{safeCurrent}</span>
        <span> {ofText} </span>
        <span className="font-bold text-zinc-900 dark:text-white">{totalPages}</span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-1.5 order-1 sm:order-2 max-w-full">
        {/* Previous Button */}
        {safeCurrent > 1 ? (
          <Link
            href={getPageUrl(safeCurrent - 1)}
            className="inline-flex items-center justify-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-3 rounded-xl text-xs font-semibold text-zinc-700 dark:text-zinc-200 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-teal-500/50 hover:text-teal-600 dark:hover:text-teal-400 transition shadow-2xs shrink-0"
            aria-label={prevText}
            title={prevText}
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="hidden sm:inline">{prevText}</span>
          </Link>
        ) : (
          <span
            className="inline-flex items-center justify-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-3 rounded-xl text-xs font-semibold text-zinc-400 dark:text-zinc-600 bg-zinc-100/50 dark:bg-zinc-900/30 border border-zinc-200/50 dark:border-zinc-800/50 cursor-not-allowed shrink-0"
            aria-disabled="true"
            aria-label={prevText}
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="hidden sm:inline">{prevText}</span>
          </span>
        )}

        {/* Windowed Page Buttons with Ellipsis */}
        <div className="flex flex-wrap items-center justify-center gap-1">
          {visiblePages.map((item) => {
            if (item === "ellipsis-left" || item === "ellipsis-right") {
              return (
                <span
                  key={item}
                  aria-hidden="true"
                  className="flex items-center justify-center w-6 sm:w-8 h-8 sm:h-9 text-xs font-semibold text-zinc-400 dark:text-zinc-500 select-none"
                >
                  ...
                </span>
              );
            }

            const isCurrent = item === safeCurrent;
            return isCurrent ? (
              <span
                key={item}
                aria-current="page"
                className="flex items-center justify-center min-w-8 sm:min-w-9 h-8 sm:h-9 px-2.5 sm:px-3 rounded-xl text-xs font-bold text-white bg-teal-600 shadow-xs"
              >
                {item}
              </span>
            ) : (
              <Link
                key={item}
                href={getPageUrl(item)}
                className="flex items-center justify-center min-w-8 sm:min-w-9 h-8 sm:h-9 px-2.5 sm:px-3 rounded-xl text-xs font-semibold text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-teal-500/40 hover:text-teal-600 dark:hover:text-teal-400 transition shadow-2xs"
              >
                {item}
              </Link>
            );
          })}
        </div>

        {/* Next Button */}
        {safeCurrent < totalPages ? (
          <Link
            href={getPageUrl(safeCurrent + 1)}
            className="inline-flex items-center justify-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-3 rounded-xl text-xs font-semibold text-zinc-700 dark:text-zinc-200 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-teal-500/50 hover:text-teal-600 dark:hover:text-teal-400 transition shadow-2xs shrink-0"
            aria-label={nextText}
            title={nextText}
          >
            <span className="hidden sm:inline">{nextText}</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        ) : (
          <span
            className="inline-flex items-center justify-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-3 rounded-xl text-xs font-semibold text-zinc-400 dark:text-zinc-600 bg-zinc-100/50 dark:bg-zinc-900/30 border border-zinc-200/50 dark:border-zinc-800/50 cursor-not-allowed shrink-0"
            aria-disabled="true"
            aria-label={nextText}
          >
            <span className="hidden sm:inline">{nextText}</span>
            <ChevronRight className="h-4 w-4" />
          </span>
        )}
      </div>
    </nav>
  );
}
