"use client";

import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { isAxiosError } from "axios";
import { toast } from "sonner";
import { ChevronDown, Search } from "lucide-react";

import { adminApi } from "@/lib/admin-api";
import { formatDate, formatPrice } from "@/lib/format";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import type { Order, OrderStatus } from "@/types/order";
import { ORDERS_CHANGED_EVENT } from "@/hooks/usePendingOrders";

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Pendiente",
  completed: "Completado",
  cancelled: "Cancelado",
};

const STATUS_STYLE: Record<OrderStatus, string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-600/20",
  completed: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  cancelled: "bg-gray-100 text-gray-600 ring-gray-500/20",
};

type Filter = "all" | OrderStatus;

type PendingAction = { order: Order; action: "complete" | "cancel" } | null;

function errorMessage(error: unknown, fallback: string) {
  if (isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message.join(". ");
    if (typeof message === "string") return message;
  }
  return fallback;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [processing, setProcessing] = useState(false);

  const fetchOrders = useCallback(
    () =>
      adminApi
        .get<Order[]>("/orders")
        .then(({ data }) => setOrders(Array.isArray(data) ? data : []))
        .catch((error) =>
          toast.error(
            errorMessage(error, "No se pudieron cargar los pedidos."),
          ),
        )
        .finally(() => setLoading(false)),
    [],
  );

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const loadOrders = () => {
    setLoading(true);
    fetchOrders();
  };

  const counts = useMemo(() => {
    const result = {
      all: orders.length,
      pending: 0,
      completed: 0,
      cancelled: 0,
    };
    for (const order of orders) result[order.status] += 1;
    return result;
  }, [orders]);

  const pendingRevenue = useMemo(
    () =>
      orders
        .filter((order) => order.status === "pending")
        .reduce((sum, order) => sum + Number(order.total), 0),
    [orders],
  );

  const filteredOrders = useMemo(() => {
    const term = search.trim().toLowerCase();

    return orders.filter((order) => {
      if (filter !== "all" && order.status !== filter) return false;
      if (!term) return true;

      return (
        String(order.id).includes(term) ||
        order.customer?.name.toLowerCase().includes(term) ||
        order.customer?.phone?.toLowerCase().includes(term)
      );
    });
  }, [orders, filter, search]);

  const runAction = async () => {
    if (!pendingAction) return;

    const { order, action } = pendingAction;

    try {
      setProcessing(true);
      const { data } = await adminApi.patch<Order>(
        `/orders/${order.id}/${action}`,
      );

      setOrders((current) =>
        current.map((entry) =>
          entry.id === order.id ? { ...entry, status: data.status } : entry,
        ),
      );

      window.dispatchEvent(new Event(ORDERS_CHANGED_EVENT));

      toast.success(
        action === "complete"
          ? `Pedido #${order.id} marcado como completado.`
          : `Pedido #${order.id} cancelado. El stock fue repuesto.`,
      );
    } catch (error) {
      toast.error(errorMessage(error, "No se pudo actualizar el pedido."));
    } finally {
      setProcessing(false);
      setPendingAction(null);
    }
  };

  const filters: { value: Filter; label: string }[] = [
    { value: "all", label: "Todos" },
    { value: "pending", label: "Pendientes" },
    { value: "completed", label: "Completados" },
    { value: "cancelled", label: "Cancelados" },
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-950">
            Pedidos
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Pedidos registrados desde la tienda en línea.
          </p>
        </div>

        <button
          type="button"
          onClick={loadOrders}
          disabled={loading}
          className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          Actualizar
        </button>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Por atender</p>
          <p className="mt-2 text-3xl font-bold text-gray-950">
            {counts.pending}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Monto pendiente</p>
          <p className="mt-2 text-3xl font-bold text-gray-950">
            {formatPrice(pendingRevenue)}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Completados</p>
          <p className="mt-2 text-3xl font-bold text-gray-950">
            {counts.completed}
          </p>
        </div>
      </div>

      <div className="mt-8 overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 p-4">
          <div className="flex flex-wrap gap-1 rounded-lg bg-gray-100 p-1">
            {filters.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                  filter === value
                    ? "bg-white text-gray-950 shadow-sm"
                    : "text-gray-600 hover:text-gray-950"
                }`}
              >
                {label}
                <span className="ml-1.5 text-xs text-gray-400">
                  {counts[value]}
                </span>
              </button>
            ))}
          </div>

          <label className="relative block w-full sm:w-72">
            <span className="sr-only">Buscar pedidos</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="N.º, cliente o teléfono"
              className="w-full rounded-lg border border-gray-200 py-2 pl-9 pr-3 text-sm outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-900/10"
            />
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-left text-gray-500">
              <tr>
                <th className="w-10 px-4 py-3" />
                <th className="px-4 py-3 font-medium">Pedido</th>
                <th className="px-4 py-3 font-medium">Cliente</th>
                <th className="px-4 py-3 font-medium">Fecha</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 text-right font-medium">Total</th>
                <th className="px-4 py-3 text-right font-medium">Acciones</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <tr key={index}>
                    <td colSpan={7} className="px-4 py-4">
                      <div className="h-5 animate-pulse rounded bg-gray-100" />
                    </td>
                  </tr>
                ))
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-16 text-center">
                    <p className="font-medium text-gray-900">Sin pedidos</p>
                    <p className="mt-1 text-gray-500">
                      {orders.length === 0
                        ? "Todavía no se registraron pedidos."
                        : "Ningún pedido coincide con los filtros."}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const expanded = expandedId === order.id;
                  const units = order.items.reduce(
                    (sum, item) => sum + item.quantity,
                    0,
                  );

                  return (
                    <Fragment key={order.id}>
                      <tr className="transition hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedId(expanded ? null : order.id)
                            }
                            aria-expanded={expanded}
                            aria-label={`Ver detalle del pedido ${order.id}`}
                            className="rounded p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-900"
                          >
                            <ChevronDown
                              className={`h-4 w-4 transition-transform ${
                                expanded ? "rotate-180" : ""
                              }`}
                            />
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-gray-950">
                            #{order.id}
                          </p>
                          <p className="text-xs text-gray-500">
                            {units} {units === 1 ? "unidad" : "unidades"}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-gray-900">
                            {order.customer?.name ?? "—"}
                          </p>
                          <p className="text-xs text-gray-500">
                            {order.customer?.phone ?? ""}
                          </p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                          {formatDate(order.createdAt)}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
                              STATUS_STYLE[order.status]
                            }`}
                          >
                            {STATUS_LABEL[order.status]}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-gray-950">
                          {formatPrice(order.total)}
                        </td>
                        <td className="px-4 py-3">
                          {order.status === "pending" ? (
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setPendingAction({ order, action: "cancel" })
                                }
                                className="rounded-lg px-3 py-1.5 text-xs font-medium text-gray-600 transition hover:bg-red-50 hover:text-red-700"
                              >
                                Cancelar
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setPendingAction({
                                    order,
                                    action: "complete",
                                  })
                                }
                                className="rounded-lg bg-gray-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-gray-800"
                              >
                                Completar
                              </button>
                            </div>
                          ) : (
                            <p className="text-right text-xs text-gray-400">
                              —
                            </p>
                          )}
                        </td>
                      </tr>

                      {expanded && (
                        <tr className="bg-gray-50/70">
                          <td />
                          <td colSpan={6} className="px-4 pb-5 pt-2">
                            <div className="grid gap-6 lg:grid-cols-[1fr_260px]">
                              <ul className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white">
                                {order.items.map((item) => (
                                  <li
                                    key={item.id}
                                    className="flex items-start justify-between gap-4 px-4 py-3"
                                  >
                                    <div>
                                      <p className="font-medium text-gray-900">
                                        {item.productName}
                                      </p>
                                      <p className="mt-0.5 text-xs text-gray-500">
                                        {[
                                          item.colorName &&
                                            `Color: ${item.colorName}`,
                                          ...(
                                            item.configurationSnapshot ?? []
                                          ).map(
                                            (c) => `${c.option}: ${c.value}`,
                                          ),
                                        ]
                                          .filter(Boolean)
                                          .join(" · ") || "Modelo base"}
                                      </p>
                                    </div>
                                    <div className="text-right">
                                      <p className="font-medium text-gray-900">
                                        {formatPrice(item.subtotal)}
                                      </p>
                                      <p className="text-xs text-gray-500">
                                        {item.quantity} ×{" "}
                                        {formatPrice(item.unitPrice)}
                                      </p>
                                    </div>
                                  </li>
                                ))}
                              </ul>

                              <div className="rounded-lg border border-gray-200 bg-white p-4 text-sm">
                                <p className="font-semibold text-gray-900">
                                  Contacto
                                </p>
                                <dl className="mt-3 space-y-2 text-gray-600">
                                  <div>
                                    <dt className="text-xs text-gray-400">
                                      Teléfono
                                    </dt>
                                    <dd>{order.customer?.phone || "—"}</dd>
                                  </div>
                                  <div>
                                    <dt className="text-xs text-gray-400">
                                      Correo
                                    </dt>
                                    <dd className="break-all">
                                      {order.customer?.email || "—"}
                                    </dd>
                                  </div>
                                  <div>
                                    <dt className="text-xs text-gray-400">
                                      Dirección
                                    </dt>
                                    <dd>{order.customer?.address || "—"}</dd>
                                  </div>
                                </dl>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        open={pendingAction !== null}
        title={
          pendingAction?.action === "complete"
            ? `¿Completar el pedido #${pendingAction.order.id}?`
            : `¿Cancelar el pedido #${pendingAction?.order.id}?`
        }
        description={
          pendingAction?.action === "complete"
            ? "El pedido se marcará como entregado. Esta acción no se puede deshacer."
            : "Las unidades del pedido volverán al inventario. Esta acción no se puede deshacer."
        }
        confirmText={
          processing
            ? "Procesando..."
            : pendingAction?.action === "complete"
              ? "Completar pedido"
              : "Cancelar pedido"
        }
        cancelText="Volver"
        destructive={pendingAction?.action !== "complete"}
        onConfirm={runAction}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}
