import { Suspense } from "react";
import type { Metadata } from "next";

import PageHeader from "@/components/store/PageHeader";
import ProductGrid from "@/components/store/ProductGrid";
import Pagination from "@/components/store/Pagination";
import CatalogFilters, {
  type CatalogCategory,
} from "@/components/store/CatalogFilters";
import { storeGet } from "@/lib/store-api";
import type { Product } from "@/types/product";

export const metadata: Metadata = {
  title: "Catálogo",
  description:
    "Catálogo completo de muebles metálicos IRBA: oficina, hogar, hospital e industria.",
};

const PAGE_SIZE = 12;

interface StoreCategory {
  id: number;
  name: string;
  parent?: { id: number } | null;
  children?: { id: number }[];
}

/** Ordena las categorías como árbol (padre y debajo sus hijas). */
function toTree(categories: StoreCategory[]): CatalogCategory[] {
  const childIds = new Set(
    categories.flatMap((c) => (c.children ?? []).map((child) => child.id)),
  );
  const byId = new Map(categories.map((c) => [c.id, c]));
  const result: CatalogCategory[] = [];
  const visit = (category: StoreCategory, depth: number) => {
    if (result.some((r) => r.id === category.id)) return;
    result.push({ id: category.id, name: category.name, depth });
    for (const child of category.children ?? []) {
      const full = byId.get(child.id);
      if (full) visit(full, depth + 1);
    }
  };
  categories
    .filter((c) => !childIds.has(c.id))
    .sort((a, b) => a.name.localeCompare(b.name))
    .forEach((c) => visit(c, 0));
  return result;
}

function single(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = single(sp.q)?.trim() ?? "";
  const category = /^\d+$/.test(single(sp.category) ?? "")
    ? single(sp.category)!
    : "";
  const offers = single(sp.offers) === "1";
  const page = Math.max(1, Number.parseInt(single(sp.page) ?? "1", 10) || 1);

  const params = new URLSearchParams({
    page: String(page),
    limit: String(PAGE_SIZE),
  });
  if (q) params.set("search", q);
  if (category) params.set("category", category);
  if (offers) params.set("onSale", "true");

  const [result, categories] = await Promise.all([
    storeGet<{ data: Product[]; total: number; lastPage: number }>(
      `/store/products?${params}`,
      { data: [], total: 0, lastPage: 1 },
    ),
    storeGet<StoreCategory[]>("/store/categories", []),
  ]);

  const hrefFor = (target: number) => {
    const next = new URLSearchParams();
    if (q) next.set("q", q);
    if (category) next.set("category", category);
    if (offers) next.set("offers", "1");
    if (target > 1) next.set("page", String(target));
    const qs = next.toString();
    return qs ? `/catalog?${qs}` : "/catalog";
  };

  const filtered = Boolean(q || category || offers);

  return (
    <main className="bg-white">
      <PageHeader
        eyebrow="Tienda"
        title="Catálogo"
        description="Todos nuestros muebles metálicos, listos para configurar a tu medida."
      />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-12">
        <Suspense>
          <CatalogFilters
            categories={toTree(categories)}
            total={result.total}
          />
        </Suspense>

        <div className="mt-10">
          <ProductGrid
            products={result.data}
            emptyTitle={filtered ? "No encontramos productos" : undefined}
            emptyDescription={
              filtered
                ? "Prueba con otra búsqueda o quita algún filtro."
                : undefined
            }
          />
        </div>

        <Pagination
          page={Math.min(page, Math.max(result.lastPage, 1))}
          totalPages={result.lastPage}
          hrefFor={hrefFor}
        />
      </section>
    </main>
  );
}
