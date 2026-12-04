export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

/** Formato único de precios para toda la tienda: "Bs 1.250,00". */
export function formatPrice(value: number | string) {
  return `Bs ${Number(value).toLocaleString("es-BO", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDate(value: string | Date) {
  return new Date(value).toLocaleString("es-BO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Enlace de WhatsApp con mensaje opcional; null si no hay número. */
export function whatsappLink(number?: string | null, message?: string | null) {
  if (!number) return null;
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${number}${text}`;
}

/** Aplica un porcentaje de descuento (igual que el backend). */
export function applyDiscount(price: number | string, percent = 0) {
  return Math.round(Number(price) * (100 - percent)) / 100;
}

/** URL pública del sitio (para sitemap y metadatos). */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3001"
).replace(/\/$/, "");
