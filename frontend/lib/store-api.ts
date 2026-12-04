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
    console.error(`Error cargando ${path}:`, error);
    return fallback;
  }
}
