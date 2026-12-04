import Link from "next/link";
import { Check } from "lucide-react";

import { storeGet } from "@/lib/store-api";
import { formatDate, formatPrice, whatsappLink } from "@/lib/format";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";
import type { StoreSettings } from "@/types/settings";

interface PublicOrder {
  id: number;
  status: "pending" | "completed" | "cancelled";
  total: number;
  createdAt: string;
  items: {
    id: number;
    productName: string;
    colorName: string | null;
    configurationSnapshot: { option: string; value: string }[];
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }[];
}

const STATUS_LABEL: Record<PublicOrder["status"], string> = {
  pending: "Pendiente de confirmación",
  completed: "Completado",
  cancelled: "Cancelado",
};

export default async function CheckoutConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const orderId = Number(id);

  const [order, settings] = await Promise.all([
    Number.isInteger(orderId) && orderId > 0
      ? storeGet<PublicOrder | null>(`/orders/${orderId}/public`, null)
      : Promise.resolve(null),
    storeGet<StoreSettings | null>("/settings", null),
  ]);

  const contactHref = whatsappLink(
    settings?.whatsappNumber,
    `Hola IRBA, quiero consultar por mi pedido #${order?.id ?? id}.`,
  );

  if (!order) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-gray-50 px-4 py-16">
        <div className="text-center">
          <h1 className="text-2xl font-black tracking-tight text-gray-950">
            No encontramos ese pedido
          </h1>
          <p className="mt-3 text-sm text-gray-500">
            Revisa el número o contáctanos para ayudarte.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex rounded-full bg-gray-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-gray-800"
          >
            Volver a la tienda
          </Link>
        </div>
      </main>
    );
  }

  const units = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <main className="bg-gray-50 px-4 py-12 sm:py-16">
      <div className="mx-auto max-w-2xl">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <Check className="h-7 w-7" strokeWidth={2.5} />
          </div>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
            Pedido registrado
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-gray-950 sm:text-4xl">
            ¡Gracias por tu compra!
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-600">
            Nos comunicaremos contigo para coordinar el pago y la entrega.
            Guarda tu número de pedido para cualquier consulta.
          </p>
        </div>

        <section className="mt-10 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="grid grid-cols-2 gap-4 border-b border-gray-200 bg-gray-50/60 px-6 py-5 sm:grid-cols-3">
            <div>
              <p className="text-xs text-gray-500">Pedido</p>
              <p className="mt-1 text-lg font-bold text-gray-950">
                #{order.id}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Fecha</p>
              <p className="mt-1 text-sm font-medium text-gray-900">
                {formatDate(order.createdAt)}
              </p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="text-xs text-gray-500">Estado</p>
              <p className="mt-1 text-sm font-medium text-gray-900">
                {STATUS_LABEL[order.status]}
              </p>
            </div>
          </div>

          <ul className="divide-y divide-gray-100 px-6">
            {order.items.map((item) => {
              const details = [
                item.colorName && `Color: ${item.colorName}`,
                ...item.configurationSnapshot.map(
                  (config) => `${config.option}: ${config.value}`,
                ),
              ].filter(Boolean);

              return (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-4 py-4"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-gray-950">
                      {item.productName}
                    </p>
                    {details.length > 0 && (
                      <p className="mt-0.5 text-xs leading-5 text-gray-500">
                        {details.join(" · ")}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-gray-500">
                      {item.quantity} × {formatPrice(item.unitPrice)}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold text-gray-950">
                    {formatPrice(item.subtotal)}
                  </p>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center justify-between border-t border-gray-200 px-6 py-5">
            <span className="text-sm text-gray-600">
              Total · {units} {units === 1 ? "unidad" : "unidades"}
            </span>
            <span className="text-2xl font-black text-gray-950">
              {formatPrice(order.total)}
            </span>
          </div>
        </section>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          {contactHref && (
            <a
              href={contactHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1ebe5b]"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Consultar por WhatsApp
            </a>
          )}
          <Link
            href="/catalog"
            className="inline-flex items-center justify-center rounded-full border border-gray-300 bg-white px-6 py-3.5 text-sm font-semibold text-gray-900 transition hover:border-gray-950"
          >
            Seguir comprando
          </Link>
        </div>
      </div>
    </main>
  );
}
