"use client";

import Link from "next/link";
import { useCart } from "@/components/store/CartProvider";
import { formatPrice } from "@/lib/format";

export default function CartPage() {
  const { items, itemCount, total, hydrated, removeItem, updateQuantity } =
    useCart();

  if (!hydrated) {
    return (
      <main className="mx-auto max-w-7xl px-6 py-16">
        <p className="text-gray-500">Cargando carrito...</p>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-7xl px-6 py-20">
        <div className="mx-auto max-w-lg text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gray-100">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="h-9 w-9 text-gray-500"
              aria-hidden="true"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
          </div>

          <h1 className="mt-6 text-3xl font-bold tracking-tight text-gray-900">
            Tu carrito está vacío
          </h1>

          <p className="mt-3 text-gray-500">
            Explora nuestro catálogo y encuentra los muebles que necesitas.
          </p>

          <Link
            href="/catalog"
            className="mt-8 inline-flex items-center justify-center rounded-xl bg-gray-900 px-6 py-3 font-semibold text-white transition hover:bg-gray-800"
          >
            Seguir comprando
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-10 md:py-14">
      <div className="mb-10">
        <p className="text-sm font-medium uppercase tracking-wider text-gray-500">
          Tu selección
        </p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900 md:text-4xl">
          Mi carrito
        </h1>

        <p className="mt-3 text-gray-500">
          Revisa tus productos y sus cantidades antes de continuar.
        </p>
      </div>

      <div className="grid items-start gap-10 lg:grid-cols-[1fr_340px]">
        <section className="space-y-4">
          {items.map((item) => (
            <article
              key={item.key}
              className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-6"
            >
              <div className="flex items-start gap-4 sm:gap-6">
                <Link
                  href={`/products/${item.productId}`}
                  className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-50 sm:h-28 sm:w-28"
                >
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.productName}
                      className="block h-full w-full object-contain p-2"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-gray-400">
                      Sin imagen
                    </div>
                  )}
                </Link>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <Link
                        href={`/products/${item.productId}`}
                        className="text-lg font-semibold text-gray-900 transition hover:text-gray-600"
                      >
                        {item.productName}
                      </Link>

                      {item.colorName && (
                        <p className="mt-1 text-sm text-gray-500">
                          Color: {item.colorName}
                        </p>
                      )}
                    </div>

                    <p className="text-lg font-bold text-gray-900">
                      {formatPrice(item.unitPrice * item.quantity)}
                    </p>
                  </div>

                  {item.configurationSnapshot.length > 0 && (
                    <div className="mt-3 space-y-1">
                      {item.configurationSnapshot.map((option) => (
                        <p
                          key={`${option.option}-${option.value}`}
                          className="text-sm text-gray-500"
                        >
                          {option.option}: {option.value}
                        </p>
                      ))}
                    </div>
                  )}

                  <p className="mt-3 text-sm text-gray-500">
                    Precio unitario: {formatPrice(item.unitPrice)}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                    <div className="inline-flex h-10 items-center rounded-xl border border-gray-200 p-1">
                      <button
                        type="button"
                        aria-label={`Disminuir cantidad de ${item.productName}`}
                        disabled={item.quantity <= 1}
                        onClick={() =>
                          updateQuantity(item.key, item.quantity - 1)
                        }
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-lg text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        −
                      </button>

                      <span
                        className="w-9 text-center text-sm font-semibold text-gray-900"
                        aria-label={`Cantidad: ${item.quantity}`}
                      >
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        aria-label={`Aumentar cantidad de ${item.productName}`}
                        disabled={item.quantity >= item.stock}
                        onClick={() =>
                          updateQuantity(item.key, item.quantity + 1)
                        }
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-lg text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      className="text-sm font-medium text-gray-500 underline-offset-4 transition hover:text-red-600 hover:underline"
                    >
                      Eliminar
                    </button>
                  </div>

                  <p className="mt-2 text-xs text-gray-400">
                    Stock registrado: {item.stock} unidades
                  </p>
                </div>
              </div>
            </article>
          ))}

          <div className="pt-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-gray-900"
            >
              <span aria-hidden="true">←</span>
              Seguir comprando
            </Link>
          </div>
        </section>

        <aside className="rounded-2xl border border-gray-200 bg-gray-50 p-6 lg:sticky lg:top-8">
          <h2 className="text-xl font-bold text-gray-900">
            Resumen del pedido
          </h2>

          <div className="mt-6 flex items-center justify-between text-sm text-gray-600">
            <span>Productos</span>
            <span>
              {itemCount} {itemCount === 1 ? "unidad" : "unidades"}
            </span>
          </div>

          <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
            <span>Subtotal</span>
            <span>{formatPrice(total)}</span>
          </div>

          <div className="my-6 border-t border-gray-200" />

          <div className="flex items-center justify-between gap-3">
            <span className="font-semibold text-gray-900">Total</span>
            <span className="text-2xl font-bold text-gray-900">
              {formatPrice(total)}
            </span>
          </div>

          <p className="mt-4 text-xs leading-5 text-gray-500">
            El total se calcula con los precios registrados en el carrito. El
            stock y los precios se verificarán nuevamente al confirmar el
            pedido.
          </p>

          <Link
            href="/checkout"
            className="mt-6 flex w-full items-center justify-center rounded-xl bg-gray-900 px-6 py-4 text-sm font-semibold text-white transition hover:bg-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2"
          >
            Continuar con el pedido
          </Link>
        </aside>
      </div>
    </main>
  );
}
