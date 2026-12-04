import Hero from "@/components/store/Hero";
import Features from "@/components/store/Features";
import ProductSection from "@/components/store/ProductSection";
import CTA from "@/components/store/CTA";
import { storeGet } from "@/lib/store-api";
import type { Product } from "@/types/product";

interface HomeData {
  featured: Product[];
  offers: Product[];
}

export default async function Home() {
  const data = await storeGet<HomeData>("/store/home", {
    featured: [],
    offers: [],
  });

  return (
    <main className="bg-white">
      <Hero />

      <Features />

      <ProductSection
        eyebrow="Selección IRBA"
        title="Productos destacados"
        description="Los muebles preferidos por nuestros clientes."
        products={data.featured}
        href="/catalog"
        linkLabel="Ver catálogo completo"
      />

      <CTA />

      <ProductSection
        eyebrow="Precios especiales"
        title="Productos en oferta"
        description="Aprovecha nuestros descuentos por tiempo limitado."
        products={data.offers}
        href="/offers"
        linkLabel="Ver todas las ofertas"
      />
    </main>
  );
}
