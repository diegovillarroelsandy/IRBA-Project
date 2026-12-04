"use client";

import Link from "next/link";
import { Dialog } from "@base-ui/react/dialog";
import { toast } from "sonner";

import { useCart } from "@/components/store/CartProvider";
import { formatPrice } from "@/lib/format";

export default function CartDrawer() {
  const {
    items,
    itemCount,
    total,
    cartOpen,
    openCart,
    closeCart,
    removeItem,
    updateQuantity,
  } = useCart();

  return (
    <Dialog.Root
      open={cartOpen}
      onOpenChange={(open) => {
        if (open) {
          openCart();
        } else {
          closeCart();
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[60] bg-black/40 transition-opacity duration-300 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0" />

        <Dialog.Popup className="fixed inset-y-0 right-0 z-[61] flex h-dvh w-full max-w-md flex-col bg-white shadow-2xl outline-none transition-transform duration-300 data-[starting-style]:translate-x-full data-[ending-style]:translate-x-full">
          <div className="flex items-center justify-between border-b px-5 py-4">
            <div>
              <Dialog.Title className="text-xl font-bold text-gray-900">
                Tu carrito
              </Dialog.Title>

              <p className="mt-1 text-sm text-gray-500">
                {itemCount} {itemCount === 1 ? "artículo" : "artículos"}
              </p>
            </div>

            <Dialog.Close
              aria-label="Cerrar carrito"
              className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </Dialog.Close>
          </div>

          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
              <p className="text-lg font-semibold text-gray-900">
                Tu carrito está vacío
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Explora nuestro catálogo y encuentra lo que necesitas.
              </p>

              <Link
                href="/catalog"
                onClick={closeCart}
                className="mt-6 rounded-full bg-gray-950 px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
              >
                Explorar catálogo
              </Link>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto px-5 py-4">
                <ul className="divide-y divide-gray-100">
                  {items.map((item) => (
                    <li key={item.key} className="flex gap-3 py-4">
                      <Link
                        href={`/products/${item.productId}`}
                        onClick={closeCart}
                        className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-50"
                      >
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.productName}
                            style={{
                              display: "block",
                              width: "64px",
                              height: "64px",
                              maxWidth: "64px",
                              objectFit: "contain",
                              padding: "4px",
                              boxSizing: "border-box",
                            }}
                          />
                        ) : (
                          <span className="text-center text-[10px] text-gray-400">
                            Sin imagen
                          </span>
                        )}
                      </Link>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/products/${item.productId}`}
                            onClick={closeCart}
                            className="line-clamp-2 text-sm font-semibold text-gray-900 hover:text-gray-600"
                          >
                            {item.productName}
                          </Link>

                          <button
                            type="button"
                            onClick={() => removeItem(item.key)}
                            aria-label={`Eliminar ${item.productName}`}
                            className="shrink-0 text-sm text-gray-400 transition hover:text-red-600"
                          >
                            Eliminar
                          </button>
                        </div>

                        {item.colorName && (
                          <p className="mt-1 text-xs text-gray-500">
                            Color: {item.colorName}
                          </p>
                        )}

                        {item.configurationSnapshot.map((config, index) => (
                          <p
                            key={`${config.option}-${index}`}
                            className="text-xs text-gray-500"
                          >
                            {config.option}: {config.value}
                          </p>
                        ))}

                        <p className="mt-2 text-sm font-medium text-gray-900">
                          {formatPrice(item.unitPrice)}
                        </p>

                        <div className="mt-3 flex items-center justify-between gap-3">
                          <div className="flex items-center rounded-lg border border-gray-200">
                            <button
                              type="button"
                              aria-label="Disminuir cantidad"
                              disabled={item.quantity <= 1}
                              onClick={() =>
                                updateQuantity(item.key, item.quantity - 1)
                              }
                              className="px-3 py-1.5 text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-30"
                            >
                              −
                            </button>

                            <span className="min-w-8 text-center text-sm">
                              {item.quantity}
                            </span>

                            <button
                              type="button"
                              aria-label="Aumentar cantidad"
                              disabled={item.quantity >= item.stock}
                              onClick={() => {
                                const updated = updateQuantity(
                                  item.key,
                                  item.quantity + 1,
                                );

                                if (!updated) {
                                  toast.warning(
                                    `Stock disponible: ${item.stock} unidades.`,
                                  );
                                }
                              }}
                              className="px-3 py-1.5 text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-30"
                            >
                              +
                            </button>
                          </div>

                          <p className="text-sm font-semibold text-gray-900">
                            {formatPrice(item.unitPrice * item.quantity)}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t bg-white px-5 py-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">
                    Subtotal estimado
                  </span>

                  <span className="text-lg font-bold text-gray-900">
                    {formatPrice(total)}
                  </span>
                </div>

                <p className="mt-2 text-xs text-gray-500">
                  Los precios y el stock se validan al registrar el pedido.
                </p>

                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="mt-5 flex w-full items-center justify-center rounded-full bg-gray-950 px-5 py-3.5 font-semibold text-white transition hover:bg-gray-800"
                >
                  Continuar con el pedido
                </Link>

                <button
                  type="button"
                  onClick={closeCart}
                  className="mt-3 w-full rounded-xl px-5 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
                >
                  Seguir comprando
                </button>
              </div>
            </>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
