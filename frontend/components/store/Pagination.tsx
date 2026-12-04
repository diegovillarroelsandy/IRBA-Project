import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Props {
  page: number;
  totalPages: number;
  /** Construye el enlace de una página conservando los filtros. */
  hrefFor: (page: number) => string;
}

/** Páginas visibles: primera, última y las cercanas a la actual. */
function visiblePages(page: number, total: number): (number | "…")[] {
  const pages = new Set([1, total, page - 1, page, page + 1]);
  const sorted = [...pages]
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);
  const result: (number | "…")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push("…");
    result.push(p);
  });
  return result;
}

export default function Pagination({ page, totalPages, hrefFor }: Props) {
  if (totalPages <= 1) return null;

  const base =
    "inline-flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm font-medium transition";

  return (
    <nav
      aria-label="Paginación"
      className="mt-12 flex items-center justify-center gap-1"
    >
      {page > 1 ? (
        <Link
          href={hrefFor(page - 1)}
          aria-label="Página anterior"
          className={`${base} text-gray-700 hover:bg-gray-100`}
        >
          <ChevronLeft className="h-4 w-4" />
        </Link>
      ) : (
        <span className={`${base} text-gray-300`} aria-hidden="true">
          <ChevronLeft className="h-4 w-4" />
        </span>
      )}

      {visiblePages(page, totalPages).map((p, i) =>
        p === "…" ? (
          <span key={`gap-${i}`} className="px-1 text-gray-400">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={hrefFor(p)}
            aria-current={p === page ? "page" : undefined}
            className={`${base} ${
              p === page
                ? "bg-gray-950 text-white"
                : "text-gray-700 hover:bg-gray-100"
            }`}
          >
            {p}
          </Link>
        ),
      )}

      {page < totalPages ? (
        <Link
          href={hrefFor(page + 1)}
          aria-label="Página siguiente"
          className={`${base} text-gray-700 hover:bg-gray-100`}
        >
          <ChevronRight className="h-4 w-4" />
        </Link>
      ) : (
        <span className={`${base} text-gray-300`} aria-hidden="true">
          <ChevronRight className="h-4 w-4" />
        </span>
      )}
    </nav>
  );
}
