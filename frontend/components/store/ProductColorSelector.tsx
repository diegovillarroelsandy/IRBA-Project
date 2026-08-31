"use client";

import type { ProductColor } from "@/types/product-configuration";

interface ProductColorSelectorProps {
  colors: ProductColor[];
  selectedColorId: number | null;
  onChange: (colorId: number) => void;
}

export default function ProductColorSelector({
  colors,
  selectedColorId,
  onChange,
}: ProductColorSelectorProps) {
  if (colors.length === 0) return null;

  return (
    <div>
      <h2 className="mb-3 text-sm font-semibold">Color</h2>

      <div className="flex flex-wrap gap-2">
        {colors.map((color) => {
          const selected = color.id === selectedColorId;

          return (
            <button
              key={color.id}
              type="button"
              onClick={() => onChange(color.id)}
              className={`rounded-lg border px-4 py-2 text-sm transition ${
                selected
                  ? "border-black bg-black text-white"
                  : "hover:bg-gray-50"
              }`}
            >
              {color.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
