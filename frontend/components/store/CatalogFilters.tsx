"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";

export interface CatalogCategory {
  id: number;
  name: string;
  depth: number;
}

interface Props {
  categories: CatalogCategory[];
  total: number;
}

export default function CatalogFilters({ categories, total }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentQuery = searchParams.get("q") ?? "";
  const category = searchParams.get("category") ?? "";
  const offers = searchParams.get("offers") === "1";

  const [query, setQuery] = useState(currentQuery);

  // Si la URL cambia (atrás/adelante), sincroniza el buscador.
  const [syncedQuery, setSyncedQuery] = useState(currentQuery);
  if (syncedQuery !== currentQuery) {
    setSyncedQuery(currentQuery);
    setQuery(currentQuery);
  }

  const update = (changes: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    params.delete("page"); // cualquier filtro nuevo vuelve a la página 1

    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
  };

  // Búsqueda con espera de 400 ms mientras se escribe.
  useEffect(() => {
    if (query.trim() === currentQuery) return;
    const timer = setTimeout(() => update({ q: query.trim() || null }), 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const hasFilters = Boolean(currentQuery || category || offers);

  return (
    <div className="flex flex-col gap-3 border-b border-gray-200 pb-6 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-1 flex-col gap-3 sm:flex-row">
        <label className="relative block sm:max-w-sm sm:flex-1">
          <span className="sr-only">Buscar productos</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar productos..."
            className="h-11 w-full rounded-full border border-gray-200 bg-white pl-11 pr-4 text-sm outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-900/10"
          />
        </label>

        <label className="block">
          <span className="sr-only">Categoría</span>
          <select
            value={category}
            onChange={(event) =>
              update({ category: event.target.value || null })
            }
            className="h-11 w-full rounded-full border border-gray-200 bg-white px-4 text-sm text-gray-900 outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-900/10 sm:w-56"
          >
            <option value="">Todas las categorías</option>
            {categories.map((item) => (
              <option key={item.id} value={item.id}>
                {"  ".repeat(item.depth)}
                {item.depth > 0 ? "└ " : ""}
                {item.name}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          aria-pressed={offers}
          onClick={() => update({ offers: offers ? null : "1" })}
          className={`h-11 shrink-0 rounded-full border px-5 text-sm font-medium transition ${
            offers
              ? "border-red-600 bg-red-600 text-white"
              : "border-gray-200 bg-white text-gray-700 hover:border-gray-400"
          }`}
        >
          Solo ofertas
        </button>
      </div>

      <div className="flex items-center gap-4 text-sm text-gray-500">
        <span aria-live="polite" className={isPending ? "opacity-50" : ""}>
          {total} {total === 1 ? "producto" : "productos"}
        </span>
        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              startTransition(() => router.push(pathname, { scroll: false }));
            }}
            className="inline-flex items-center gap-1 font-medium text-gray-950 underline-offset-4 hover:underline"
          >
            <X className="h-3.5 w-3.5" />
            Limpiar filtros
          </button>
        )}
      </div>
    </div>
  );
}
