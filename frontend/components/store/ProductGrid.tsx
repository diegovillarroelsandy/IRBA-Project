import ProductCard from "./ProductCard";
import type { Product } from "@/types/product";

interface Props {
  products: Product[];
  emptyTitle?: string;
  emptyDescription?: string;
}

export default function ProductGrid({
  products,
  emptyTitle = "Sin productos por ahora",
  emptyDescription = "Vuelve pronto: estamos actualizando el catálogo.",
}: Props) {
  if (!products?.length) {
    return (
      <div className="rounded-2xl border border-dashed border-gray-300 px-6 py-20 text-center">
        <p className="font-semibold text-gray-950">{emptyTitle}</p>
        <p className="mt-2 text-sm text-gray-500">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
