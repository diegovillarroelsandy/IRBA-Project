"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import type { Product } from "@/types/product";
import type { ProductColor } from "@/types/product-configuration";

interface ProductGalleryProps {
  product: Product;
  selectedColor: ProductColor | null;
}

export default function ProductGallery({
  product,
  selectedColor,
}: ProductGalleryProps) {
  const images = selectedColor?.images?.length
    ? selectedColor.images
    : product.imageUrl
      ? [
          {
            id: 0,
            imageUrl: product.imageUrl,
          },
        ]
      : [];

  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    if (images.length > 0) {
      setSelectedImage(images[0].imageUrl);
    } else {
      setSelectedImage(null);
    }
  }, [selectedColor?.id, product.imageUrl]);

  if (!selectedImage) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-xl border bg-gray-50 text-gray-500">
        Sin imágenes
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-xl border bg-gray-50">
        <Image
          src={selectedImage}
          alt={product.name}
          width={800}
          height={800}
          className="aspect-square w-full object-contain p-6"
          priority
        />
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-5 gap-3">
          {images.map((image) => {
            const active = image.imageUrl === selectedImage;

            return (
              <button
                key={image.id}
                type="button"
                onClick={() => setSelectedImage(image.imageUrl)}
                className={`overflow-hidden rounded-lg border ${
                  active ? "border-black" : "border-gray-200"
                }`}
              >
                <Image
                  src={image.imageUrl}
                  alt={product.name}
                  width={160}
                  height={160}
                  className="aspect-square w-full object-contain p-2"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
