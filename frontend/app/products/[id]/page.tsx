"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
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
import { useCart } from "@/components/store/CartProvider";
import { toast } from "sonner";
import { API_URL, applyDiscount } from "@/lib/format";
import PriceTag from "@/components/store/PriceTag";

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

  const [selectedConfiguration, setSelectedConfiguration] =
    useState<ProductConfiguration | null>(null);

  const [quantity, setQuantity] = useState(1);

  const { addItem } = useCart();
  useEffect(() => {
    if (!productId) return;

    const loadProduct = async () => {
      try {
        setLoading(true);
        setError(null);
        setQuantity(1);
        setSelectedColorId(null);
        setSelectedConfiguration(null);
        const productResponse = await fetch(
          `${API_URL}/store/products/${productId}`,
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
            fetch(`${API_URL}/products/${productId}/colors`, {
              cache: "no-store",
            }),

            fetch(`${API_URL}/products/${productId}/options`, {
              cache: "no-store",
            }),

            fetch(`${API_URL}/products/${productId}/configurations`, {
              cache: "no-store",
            }),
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

  const handleAddToCart = () => {
    if (product.stock <= 0) {
      toast.error("Este producto no tiene stock disponible.");
      return;
    }

    if (colors.length > 0 && !selectedColor) {
      toast.error("Selecciona un color antes de continuar.");
      return;
    }

    if (options.length > 0 && !selectedConfiguration) {
      toast.error("Selecciona una configuración válida.");
      return;
    }

    if (quantity < 1 || quantity > product.stock) {
      toast.error("La cantidad supera el stock disponible.");
      return;
    }

    const configurationSnapshot =
      selectedConfiguration?.options.map((item) => ({
        option: item.option.name,
        value: item.optionValue.value,
      })) ?? [];

    const added = addItem({
      productId: product.id,
      productName: product.name,
      imageUrl: product.imageUrl ?? null,

      colorId: selectedColor?.id ?? null,
      colorName: selectedColor?.name ?? null,

      configurationId: selectedConfiguration?.id ?? null,
      configurationSnapshot,

      // Mismo cálculo que hace el backend al registrar el pedido.
      unitPrice: applyDiscount(
        selectedConfiguration ? selectedConfiguration.price : product.price,
        product.discountPercent ?? 0,
      ),

      quantity,
      stock: product.stock,
    });

    if (!added) {
      toast.error(
        "No puedes agregar esa cantidad. Supera el stock disponible.",
      );
      return;
    }

    toast.success("Producto agregado al carrito.");
    setQuantity(1);
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      <Link
        href="/catalog"
        className="mb-8 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-gray-950"
      >
        <span aria-hidden="true">←</span>
        Volver al catálogo
      </Link>

      <section className="grid gap-12 lg:grid-cols-2">
        <ProductGallery product={product} selectedColor={selectedColor} />

        <div>
          {product.category && (
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">
              {product.category.name}
            </p>
          )}

          <h1 className="text-4xl font-black tracking-tight text-gray-950 sm:text-5xl">
            {product.name}
          </h1>

          {product.description && (
            <p className="mt-4 leading-7 text-gray-600">
              {product.description}
            </p>
          )}

          {options.length === 0 && (
            <div className="mt-6">
              <p className="text-sm text-gray-500">Precio</p>

              <div className="mt-1">
                <PriceTag
                  price={product.price}
                  discountPercent={product.discountPercent ?? 0}
                />
              </div>
            </div>
          )}

          <div className="mt-8 space-y-8">
            {colors.length > 0 && (
              <ProductColorSelector
                colors={colors}
                selectedColorId={selectedColorId}
                onChange={setSelectedColorId}
              />
            )}

            {options.length > 0 && (
              <ProductConfigurator
                options={options}
                configurations={configurations}
                basePrice={Number(product.price)}
                discountPercent={product.discountPercent ?? 0}
                onConfigurationChange={setSelectedConfiguration}
              />
            )}
          </div>
          {selectedConfiguration && (
            <div className="mt-6 rounded-lg border p-4">
              <p className="font-semibold">Configuración seleccionada</p>

              <div className="mt-2 space-y-1 text-sm text-gray-600">
                {selectedConfiguration.options.map((item) => (
                  <p key={item.id}>
                    {item.option.name}: {item.optionValue.value}
                  </p>
                ))}
              </div>

              <div className="mt-3">
                <PriceTag
                  price={selectedConfiguration.price}
                  discountPercent={product.discountPercent ?? 0}
                  size="md"
                />
              </div>
            </div>
          )}
          <div className="mt-8 space-y-5 border-t pt-6">
            <div className="flex items-center justify-between">
              <label
                htmlFor="product-quantity"
                className="text-sm font-semibold text-gray-800"
              >
                Cantidad
              </label>

              <span className="text-xs text-gray-500">
                {product.stock > 0 ? `${product.stock} disponibles` : "Agotado"}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="inline-flex h-12 items-center rounded-xl border border-gray-200 bg-white p-1 shadow-sm">
                <button
                  type="button"
                  aria-label="Disminuir cantidad"
                  disabled={quantity <= 1}
                  onClick={() =>
                    setQuantity((current) => Math.max(1, current - 1))
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-xl text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-950 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  −
                </button>

                <input
                  id="product-quantity"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  min={1}
                  max={product.stock}
                  value={quantity}
                  disabled={product.stock < 1}
                  onChange={(event) => {
                    const value = Number(event.target.value);

                    if (Number.isInteger(value) && value >= 1) {
                      setQuantity(Math.min(value, product.stock));
                    }
                  }}
                  className="h-10 w-12 appearance-none border-0 bg-transparent text-center text-base font-semibold text-gray-900 outline-none focus:ring-0 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />

                <button
                  type="button"
                  aria-label="Aumentar cantidad"
                  disabled={quantity >= product.stock || product.stock < 1}
                  onClick={() =>
                    setQuantity((current) =>
                      Math.min(product.stock, current + 1),
                    )
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-xl text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-950 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  +
                </button>
              </div>

              <span className="text-sm text-gray-500">
                {quantity} {quantity === 1 ? "unidad" : "unidades"}
              </span>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={product.stock < 1}
              className="group flex w-full items-center justify-center gap-3 rounded-full bg-gray-950 px-6 py-4 text-sm font-semibold text-white shadow-md shadow-gray-900/10 transition-all duration-200 hover:-translate-y-0.5 hover:bg-gray-800 hover:shadow-lg hover:shadow-gray-900/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:scale-110"
              >
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>

              {product.stock < 1 ? "Producto agotado" : "Agregar al carrito"}
            </button>

            <p className="text-center text-xs text-gray-500">
              Tu selección se guardará en el carrito para continuar después.
            </p>
          </div>
        </div>
      </section>

      {/* PRODUCTOS RELACIONADOS */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 border-t pt-10">
          <div className="mb-8">
            <h2 className="text-3xl font-black tracking-tight text-gray-950">
              Productos relacionados
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Otros productos que podrían interesarte.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {relatedProducts.map((relatedProduct) => (
              <ProductCard key={relatedProduct.id} product={relatedProduct} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
