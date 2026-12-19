import { unstable_rethrow } from "next/navigation";

import { API_URL } from "@/lib/format";

/**
 * GET para páginas de la tienda renderizadas en el servidor.
 * Si el backend falla, devuelve `fallback` en lugar de romper la página.
 */
export async function storeGet<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch (error) {
    // Errores internos de Next (p. ej. al decidir si la página es dinámica)
    // deben seguir su curso; solo se atrapan los fallos reales del backend.
    unstable_rethrow(error);
    console.error(`Error cargando ${path}:`, error);
    return fallback;
  }
}
