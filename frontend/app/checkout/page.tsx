"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { useCart } from "@/components/store/CartProvider";

import { API_URL, formatPrice } from "@/lib/format";

interface CheckoutForm {
  name: string;
  phone: string;
  email: string;
  address: string;
}

interface CheckoutResponse {
  orderId: number;
  total: number;
  status: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, total, hydrated, clearCart } = useCart();

  const [form, setForm] = useState<CheckoutForm>({
    name: "",
    phone: "",
    email: "",
    address: "",
  });

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (items.length === 0) {
      toast.error("Tu carrito está vacío.");
      router.push("/cart");
      return;
    }

    setSubmitting(true);

    try {
      const customer = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        ...(form.email.trim() ? { email: form.email.trim() } : {}),
        ...(form.address.trim() ? { address: form.address.trim() } : {}),
      };

      const orderItems = items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        ...(item.colorId !== null ? { colorId: item.colorId } : {}),
        ...(item.configurationId !== null
          ? { configurationId: item.configurationId }
          : {}),
      }));

      const response = await fetch(`${API_URL}/orders/checkout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customer,
          items: orderItems,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const message = Array.isArray(data?.message)
          ? data.message.join(". ")
          : data?.message;

        throw new Error(message || "No se pudo registrar el pedido.");
      }

      const result = data as CheckoutResponse;

      if (!result.orderId) {
        throw new Error("El servidor no devolvió el identificador del pedido.");
      }

      // Vaciar el carrito únicamente después de confirmar el pedido.
      clearCart();

      toast.success("¡Tu pedido se registró correctamente!");

      router.push(`/checkout/confirmation/${result.orderId}`);
    } catch (error) {
      console.error("Error al registrar el pedido:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Ocurrió un error al procesar tu pedido.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!hydrated) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-20">
        <p className="text-center text-sm text-gray-500">
          Cargando tu carrito...
        </p>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-gray-900">
          Tu carrito está vacío
        </h1>
        <p className="mt-3 text-gray-500">
          Agrega productos antes de continuar con tu pedido.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-xl bg-gray-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-gray-800"
        >
          Volver a la tienda
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
        <Link
          href="/cart"
          className="inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-gray-900"
        >
          <span aria-hidden="true">←</span>
          Volver al carrito
        </Link>

        <div className="mt-6">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gray-500">
            Finalizar compra
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
            Datos del pedido
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-600">
            Completa tus datos de contacto para que podamos registrar tu pedido
            y comunicarnos contigo.
          </p>
        </div>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8"
          >
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Información de contacto
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Los campos marcados con * son obligatorios.
              </p>
            </div>

            <div className="mt-7 space-y-5">
              <div>
                <label
                  htmlFor="customer-name"
                  className="mb-2 block text-sm font-medium text-gray-800"
                >
                  Nombre completo *
                </label>
                <input
                  id="customer-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={120}
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  placeholder="Ingresa tu nombre"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-gray-500 focus:ring-2 focus:ring-gray-900/10"
                />
              </div>

              <div>
                <label
                  htmlFor="customer-phone"
                  className="mb-2 block text-sm font-medium text-gray-800"
                >
                  Teléfono *
                </label>
                <input
                  id="customer-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  maxLength={30}
                  value={form.phone}
                  onChange={(event) =>
                    setForm({ ...form, phone: event.target.value })
                  }
                  placeholder="Ej. 70000000"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-gray-500 focus:ring-2 focus:ring-gray-900/10"
                />
              </div>

              <div>
                <label
                  htmlFor="customer-email"
                  className="mb-2 block text-sm font-medium text-gray-800"
                >
                  Correo electrónico
                  <span className="ml-1 font-normal text-gray-400">
                    (opcional)
                  </span>
                </label>
                <input
                  id="customer-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={150}
                  value={form.email}
                  onChange={(event) =>
                    setForm({ ...form, email: event.target.value })
                  }
                  placeholder="tu@correo.com"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-gray-500 focus:ring-2 focus:ring-gray-900/10"
                />
              </div>

              <div>
                <label
                  htmlFor="customer-address"
                  className="mb-2 block text-sm font-medium text-gray-800"
                >
                  Dirección
                  <span className="ml-1 font-normal text-gray-400">
                    (opcional)
                  </span>
                </label>
                <textarea
                  id="customer-address"
                  name="address"
                  autoComplete="street-address"
                  rows={3}
                  maxLength={300}
                  value={form.address}
                  onChange={(event) =>
                    setForm({ ...form, address: event.target.value })
                  }
                  placeholder="Zona, calle, número de domicilio..."
                  className="w-full resize-y rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-gray-500 focus:ring-2 focus:ring-gray-900/10"
                />
              </div>
            </div>

            <div className="mt-8 border-t border-gray-100 pt-6">
              <button
                type="submit"
                disabled={submitting || items.length === 0}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gray-900 px-6 py-4 text-sm font-semibold text-white shadow-sm transition hover:bg-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Registrando pedido...
                  </>
                ) : (
                  "Confirmar pedido"
                )}
              </button>

              <p className="mt-3 text-center text-xs leading-5 text-gray-500">
                Al confirmar, se verificará la disponibilidad de los productos
                antes de registrar el pedido.
              </p>
            </div>
          </form>

          <aside className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-6">
            <h2 className="text-lg font-semibold text-gray-900">
              Resumen del pedido
            </h2>

            <div className="mt-5 divide-y divide-gray-100">
              {items.map((item) => (
                <div key={item.key} className="flex gap-3 py-4 first:pt-0">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-50">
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
                      <div className="flex h-full w-full items-center justify-center">
                        <span className="text-[10px] text-gray-400">
                          Sin imagen
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      {item.productName}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Cantidad: {item.quantity}
                    </p>

                    {item.colorName && (
                      <p className="mt-1 text-xs text-gray-500">
                        Color: {item.colorName}
                      </p>
                    )}

                    {item.configurationSnapshot.length > 0 && (
                      <p className="mt-1 text-xs leading-5 text-gray-500">
                        {item.configurationSnapshot
                          .map((option) => `${option.option}: ${option.value}`)
                          .join(" · ")}
                      </p>
                    )}

                    <p className="mt-2 text-sm font-semibold text-gray-900">
                      {formatPrice(item.unitPrice * item.quantity)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-2 border-t border-gray-200 pt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Productos</span>
                <span className="font-medium text-gray-900">
                  {items.reduce((sum, item) => sum + item.quantity, 0)} unidades
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <span className="font-semibold text-gray-900">
                  Total estimado
                </span>
                <span className="text-xl font-bold text-gray-950">
                  {formatPrice(total)}
                </span>
              </div>

              <p className="mt-3 text-xs leading-5 text-gray-500">
                El total mostrado es orientativo. El servidor calculará el
                importe definitivo con los precios vigentes al registrar el
                pedido.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
