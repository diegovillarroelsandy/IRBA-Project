import { Product } from './entities/product.entity';

export const MAX_DISCOUNT_PERCENT = 90;

/**
 * Descuento vigente del producto. Solo cuenta si el producto está marcado
 * como oferta, así desmarcar "Oferta" quita el descuento sin perder el valor.
 */
export function getDiscountPercent(
  product: Pick<Product, 'isOnSale' | 'discountPercent'>,
): number {
  if (!product.isOnSale) return 0;
  const percent = Math.trunc(Number(product.discountPercent) || 0);
  return Math.min(Math.max(percent, 0), MAX_DISCOUNT_PERCENT);
}

/** Aplica un porcentaje de descuento y redondea a 2 decimales. */
export function applyDiscount(price: number, percent: number): number {
  return Math.round(Number(price) * (100 - percent)) / 100;
}
