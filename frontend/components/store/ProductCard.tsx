import Image from "next/image";
import Link from "next/link";

import { formatPrice } from "@/lib/format";
import type { Product } from "@/types/product";

type Props = {
  product: Product;
};

export default function ProductCard({ product }: Props) {
  const soldOut = product.stock <= 0;
  const discount = product.discountPercent ?? 0;
  const finalPrice = product.finalPrice ?? Number(product.price);

  return (
    <Link href={`/products/${product.id}`} className="group block">
      <article>
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-gray-100">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              sizes="(min-width: 1024px) 25vw, 50vw"
              className={`object-contain p-6 mix-blend-multiply transition-transform duration-500 group-hover:scale-105 ${
                soldOut ? "opacity-50" : ""
              }`}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-gray-400">
              Sin imagen
            </div>
          )}

          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {product.isOnSale && (
              <span className="rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
                {discount > 0 ? `-${discount}%` : "Oferta"}
              </span>
            )}
            {product.isFeatured && (
              <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-gray-950 shadow-sm">
                Destacado
              </span>
            )}
            {soldOut && (
              <span className="rounded-full bg-gray-950 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
                Agotado
              </span>
            )}
          </div>
        </div>

        <div className="mt-4 px-0.5">
          {product.category && (
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-gray-500">
              {product.category.name}
            </p>
          )}

          <h2 className="mt-1 line-clamp-1 font-semibold text-gray-950 underline-offset-4 group-hover:underline">
            {product.name}
          </h2>

          <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2 text-sm">
            <span
              className={`font-semibold ${discount > 0 ? "text-red-600" : "text-gray-700"}`}
            >
              {formatPrice(finalPrice)}
            </span>
            {discount > 0 && (
              <span className="text-xs text-gray-400 line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </p>
        </div>
      </article>
    </Link>
  );
}
