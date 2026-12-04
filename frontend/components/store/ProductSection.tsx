import Link from "next/link";
import { ArrowRight } from "lucide-react";

import ProductGrid from "./ProductGrid";
import type { Product } from "@/types/product";

interface Props {
  eyebrow: string;
  title: string;
  description: string;
  products: Product[];
  href: string;
  linkLabel: string;
}

export default function ProductSection({
  eyebrow,
  title,
  description,
  products,
  href,
  linkLabel,
}: Props) {
  if (!products?.length) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-24">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">
            {eyebrow}
          </p>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-gray-950 sm:text-4xl">
            {title}
          </h2>
          <p className="mt-3 text-gray-600">{description}</p>
        </div>

        <Link
          href={href}
          className="group inline-flex items-center gap-1.5 text-sm font-semibold text-gray-950"
        >
          {linkLabel}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      <ProductGrid products={products} />
    </section>
  );
}
