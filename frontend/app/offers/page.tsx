import type { Metadata } from "next";
import PageHeader from "@/components/store/PageHeader";
import ProductGrid from "@/components/store/ProductGrid";
import { storeGet } from "@/lib/store-api";
import type { Product } from "@/types/product";

export const metadata: Metadata = {
  title: "Ofertas",
  description: "Muebles metálicos IRBA con descuento por tiempo limitado.",
};

export default async function OffersPage() {
  const products = await storeGet<Product[]>("/store/offers", []);

  return (
    <main className="bg-white">
      <PageHeader
        eyebrow="Precios especiales"
        title="Ofertas"
        description="Productos con descuento por tiempo limitado."
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        <ProductGrid
          products={products}
          emptyTitle="No hay ofertas activas"
          emptyDescription="Vuelve pronto o revisa nuestro catálogo completo."
        />
      </section>
    </main>
  );
}
