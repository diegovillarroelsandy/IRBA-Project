"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

import ProductGallery from "@/components/store/ProductGallery";
import ProductColorSelector from "@/components/store/ProductColorSelector";
import ProductConfigurator from "@/components/store/ProductConfigurator";
import ProductCard from "@/components/store/ProductCard";

import type { Product } from "@/types/product";
import type {
  ProductColor,
  ProductConfiguration,
  ProductOption,
} from "@/types/product-configuration";

interface ProductDetailResponse {
  product: Product;
  related: Product[];
}

export default function ProductPage() {
  const params = useParams();
  const productId = Number(params.id);

  const [product, setProduct] = useState<Product | null>(null);

  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);

  const [colors, setColors] = useState<ProductColor[]>([]);
  const [options, setOptions] = useState<ProductOption[]>([]);
  const [configurations, setConfigurations] = useState<ProductConfiguration[]>(
    [],
  );

  const [selectedColorId, setSelectedColorId] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!productId) return;

    const loadProduct = async () => {
      try {
        setLoading(true);
        setError(null);
        const productResponse = await fetch(
          `http://localhost:3000/store/products/${productId}`,
          {
            cache: "no-store",
          },
        );

        if (!productResponse.ok) {
          throw new Error("No se pudo cargar el producto");
        }

        const productData: ProductDetailResponse = await productResponse.json();

        setProduct(productData.product);
        setRelatedProducts(productData.related ?? []);

        const [colorsResponse, optionsResponse, configurationsResponse] =
          await Promise.all([
            fetch(`http://localhost:3000/products/${productId}/colors`, {
              cache: "no-store",
            }),

            fetch(`http://localhost:3000/products/${productId}/options`, {
              cache: "no-store",
            }),

            fetch(
              `http://localhost:3000/products/${productId}/configurations`,
              {
                cache: "no-store",
              },
            ),
          ]);

        if (colorsResponse.ok) {
          const colorsData: ProductColor[] = await colorsResponse.json();

          setColors(colorsData);

          if (colorsData.length > 0) {
            setSelectedColorId(colorsData[0].id);
          }
        }

        if (optionsResponse.ok) {
          const optionsData: ProductOption[] = await optionsResponse.json();

          setOptions(optionsData);
        }

        if (configurationsResponse.ok) {
          const configurationsData: ProductConfiguration[] =
            await configurationsResponse.json();

          setConfigurations(configurationsData);
        }
      } catch (error) {
        console.error("Error cargando producto:", error);

        setError(
          error instanceof Error ? error.message : "Error cargando el producto",
        );
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [productId]);

  if (loading) {
    return (
      <main className="mx-auto max-w-7xl p-6">
        <p className="text-gray-500">Cargando producto...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto max-w-7xl p-6">
        <p className="text-red-600">{error}</p>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="mx-auto max-w-7xl p-6">
        <p className="text-gray-500">Producto no encontrado.</p>
      </main>
    );
  }

  const selectedColor =
    colors.find((color) => color.id === selectedColorId) ?? null;
  console.log("selectedColor:", selectedColor);
  return (
    <main className="mx-auto max-w-7xl p-6">
      <section className="grid gap-12 lg:grid-cols-2">
        <ProductGallery product={product} selectedColor={selectedColor} />

        <div>
          {product.category && (
            <p className="mb-2 text-sm font-medium text-gray-500">
              {product.category.name}
            </p>
          )}

          <h1 className="text-4xl font-bold">{product.name}</h1>

          {product.description && (
            <p className="mt-4 leading-7 text-gray-600">
              {product.description}
            </p>
          )}

          {/* Si no tiene configuraciones dinámicas,
              mostramos el precio normal del producto */}
          {options.length === 0 && (
            <div className="mt-6">
              <p className="text-sm text-gray-500">Precio</p>

              <p className="mt-1 text-3xl font-bold">
                Bs {Number(product.price).toFixed(2)}
              </p>
            </div>
          )}

          <div className="mt-8 space-y-8">
            {/* COLOR */}
            {colors.length > 0 && (
              <ProductColorSelector
                colors={colors}
                selectedColorId={selectedColorId}
                onChange={setSelectedColorId}
              />
            )}

            {/* CONFIGURACIONES */}
            {options.length > 0 && (
              <ProductConfigurator
                options={options}
                configurations={configurations}
                basePrice={Number(product.price)}
              />
            )}
          </div>

          {/* STOCK */}
          <div className="mt-8 border-t pt-6">
            <p className="text-sm text-gray-500">Stock disponible</p>

            <p className="mt-1 text-lg font-semibold">{product.stock}</p>
          </div>
        </div>
      </section>

      {/* PRODUCTOS RELACIONADOS */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 border-t pt-10">
          <div className="mb-8">
            <h2 className="text-2xl font-bold">Productos relacionados</h2>

            <p className="mt-1 text-sm text-gray-500">
              Otros productos que podrían interesarte.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((relatedProduct) => (
              <ProductCard key={relatedProduct.id} product={relatedProduct} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
