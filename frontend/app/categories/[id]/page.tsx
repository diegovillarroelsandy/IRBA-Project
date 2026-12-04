import Link from "next/link";

import PageHeader from "@/components/store/PageHeader";
import ProductGrid from "@/components/store/ProductGrid";
import { storeGet } from "@/lib/store-api";
import type { Product } from "@/types/product";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const products = await storeGet<{ data: Product[] }>(
    `/store/products?category=${encodeURIComponent(id)}`,
    { data: [] },
  );

  const categoryName = products.data[0]?.category?.name ?? "Categoría";

  return (
    <main className="bg-white">
      <PageHeader eyebrow="Categoría" title={categoryName} />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        <Link
          href="/categories"
          className="mb-8 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-gray-950"
        >
          <span aria-hidden="true">←</span>
          Todas las categorías
        </Link>

        <ProductGrid
          products={products.data}
          emptyTitle="Sin productos en esta categoría"
          emptyDescription="Explora otras categorías o nuestro catálogo completo."
        />
      </section>
    </main>
  );
}
