import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import PageHeader from "@/components/store/PageHeader";
import { storeGet } from "@/lib/store-api";

export const metadata: Metadata = {
  title: "Categorías",
  description: "Explora los muebles metálicos IRBA por tipo de espacio y uso.",
};

interface StoreCategory {
  id: number;
  name: string;
  children?: StoreCategory[];
}

export default async function CategoriesPage() {
  const categories = await storeGet<StoreCategory[]>("/store/categories", []);

  return (
    <main className="bg-white">
      <PageHeader
        eyebrow="Tienda"
        title="Categorías"
        description="Encuentra el mueble que necesitas según el tipo de espacio."
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        {categories.length === 0 ? (
          <p className="text-center text-gray-500">
            Todavía no hay categorías publicadas.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => {
              const count = category.children?.length ?? 0;

              return (
                <Link
                  key={category.id}
                  href={`/categories/${category.id}`}
                  className="group flex items-start justify-between gap-4 rounded-2xl border border-gray-200 p-6 transition hover:border-gray-950"
                >
                  <div>
                    <h2 className="text-lg font-semibold text-gray-950">
                      {category.name}
                    </h2>
                    {count > 0 && (
                      <p className="mt-1 text-sm text-gray-500">
                        {count} {count === 1 ? "subcategoría" : "subcategorías"}
                      </p>
                    )}
                  </div>
                  <ArrowUpRight className="h-5 w-5 shrink-0 text-gray-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gray-950" />
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
