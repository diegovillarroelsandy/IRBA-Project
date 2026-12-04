"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { adminApi } from "@/lib/admin-api";

const POLL_MS = 30_000;
export const ORDERS_CHANGED_EVENT = "irba:orders-changed";

/**
 * Cantidad de pedidos pendientes. Consulta cada 30 s y al volver a la
 * pestaña; avisa con un toast cuando llegan pedidos nuevos.
 */
export function usePendingOrders(onOpenOrders: () => void) {
  const [pending, setPending] = useState<number | null>(null);
  const previous = useRef<number | null>(null);
  const openRef = useRef(onOpenOrders);

  useEffect(() => {
    openRef.current = onOpenOrders;
  }, [onOpenOrders]);

  const refresh = useCallback(() => {
    adminApi
      .get<{ pending: number }>("/orders/pending-count")
      .then(({ data }) => {
        const count = data.pending;
        const before = previous.current;

        if (before !== null && count > before) {
          const added = count - before;
          toast.info(
            added === 1
              ? "Llegó un pedido nuevo"
              : `Llegaron ${added} pedidos nuevos`,
            {
              description: `${count} pendiente${count === 1 ? "" : "s"} por atender.`,
              duration: 10_000,
              action: {
                label: "Ver pedidos",
                onClick: () => openRef.current(),
              },
            },
          );
        }

        previous.current = count;
        setPending(count);
      })
      .catch(() => {
        // Sin conexión o sin permisos: se reintenta en el próximo ciclo.
      });
  }, []);

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, POLL_MS);

    const onVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };

    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener(ORDERS_CHANGED_EVENT, refresh);

    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener(ORDERS_CHANGED_EVENT, refresh);
    };
  }, [refresh]);

  // Muestra la cantidad en el título de la pestaña: "(2) IRBA · ...".
  useEffect(() => {
    if (pending === null) return;
    const base = document.title.replace(/^\(\d+\)\s*/, "");
    document.title = pending > 0 ? `(${pending}) ${base}` : base;
  }, [pending]);

  return pending;
}
