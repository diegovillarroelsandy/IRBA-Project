import { applyDiscount, formatPrice } from "@/lib/format";

interface Props {
  /** Precio de lista, sin descuento. */
  price: number | string;
  discountPercent?: number;
  size?: "md" | "lg";
}

export default function PriceTag({
  price,
  discountPercent = 0,
  size = "lg",
}: Props) {
  const finalPrice = applyDiscount(price, discountPercent);
  const big = size === "lg";

  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <span
        className={`font-black tracking-tight ${big ? "text-3xl" : "text-lg"} ${
          discountPercent > 0 ? "text-red-600" : "text-gray-950"
        }`}
      >
        {formatPrice(finalPrice)}
      </span>

      {discountPercent > 0 && (
        <>
          <span
            className={`text-gray-400 line-through ${big ? "text-lg" : "text-sm"}`}
          >
            {formatPrice(price)}
          </span>
          <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700">
            -{discountPercent}%
          </span>
        </>
      )}
    </div>
  );
}
