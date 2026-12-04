import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/format";
import { storeGet } from "@/lib/store-api";
import type { Product } from "@/types/product";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories] = await Promise.all([
    storeGet<{ data: Product[] }>("/store/products?page=1&limit=1000", {
      data: [],
    }),
    storeGet<{ id: number }[]>("/store/categories", []),
  ]);

  const pages = ["", "/catalog", "/offers", "/categories", "/contact"].map(
    (path) => ({
      url: `${SITE_URL}${path}`,
      changeFrequency: "weekly" as const,
    }),
  );

  return [
    ...pages,
    ...categories.map((category) => ({
      url: `${SITE_URL}/categories/${category.id}`,
      changeFrequency: "weekly" as const,
    })),
    ...products.data.map((product) => ({
      url: `${SITE_URL}/products/${product.id}`,
      changeFrequency: "weekly" as const,
    })),
  ];
}
