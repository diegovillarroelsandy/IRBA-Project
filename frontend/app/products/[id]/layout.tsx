import type { Metadata } from "next";

import { storeGet } from "@/lib/store-api";
import { applyDiscount, formatPrice } from "@/lib/format";
import type { Product } from "@/types/product";

// La ficha es un componente de cliente; los metadatos se generan aquí.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const data = await storeGet<{ product: Product } | null>(
    `/store/products/${encodeURIComponent(id)}`,
    null,
  );

  if (!data?.product) {
    return { title: "Producto no encontrado", robots: { index: false } };
  }

  const { product } = data;
  const price = formatPrice(
    applyDiscount(product.price, product.discountPercent ?? 0),
  );
  const base = (product.description?.trim() || `${product.name} de IRBA`).slice(
    0,
    150,
  );
  const description = `${base}${/[.!?]$/.test(base) ? "" : "."} Precio: ${price}.`;

  return {
    title: product.name,
    description,
    alternates: { canonical: `/products/${product.id}` },
    openGraph: {
      title: product.name,
      description,
      images: product.imageUrl ? [{ url: product.imageUrl }] : undefined,
    },
  };
}

export default function ProductLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
