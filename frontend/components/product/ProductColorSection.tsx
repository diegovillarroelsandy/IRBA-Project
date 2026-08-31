"use client";
import Image from "next/image";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminApi } from "@/lib/admin-api";
import type { ProductColor } from "@/types/product-configuration";
import { compressImage } from "@/lib/image-utils";
interface ProductColorsSectionProps {
  productId: number;
  colors: ProductColor[];
  onRefresh: () => Promise<void>;
}

export default function ProductColorsSection({
  productId,
  colors,
  onRefresh,
}: ProductColorsSectionProps) {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploadingColorId, setUploadingColorId] = useState<number | null>(null);
  const createColor = async () => {
    if (!name.trim()) return;

    try {
      setLoading(true);

      await adminApi.post(`/products/${productId}/colors`, {
        name: name.trim(),
      });

      setName("");
      await onRefresh();
    } finally {
      setLoading(false);
    }
  };

  const deleteColor = async (colorId: number) => {
    try {
      await adminApi.delete(`/products/${productId}/colors/${colorId}`);

      await onRefresh();
    } catch (error) {
      console.error(error);
    }
  };
  const deleteColorImage = async (colorId: number, imageId: number) => {
    try {
      await adminApi.delete(
        `/products/${productId}/colors/${colorId}/images/${imageId}`,
      );

      await onRefresh();
    } catch (error) {
      console.error("Error eliminando imagen:", error);
    }
  };

  const uploadColorImage = async (colorId: number, file: File) => {
    try {
      setUploadingColorId(colorId);

      const compressedFile = await compressImage(file, 1600, 0.8);

      console.log("Original:", `${(file.size / 1024 / 1024).toFixed(2)} MB`);

      console.log(
        "Comprimida:",
        `${(compressedFile.size / 1024 / 1024).toFixed(2)} MB`,
      );

      const formData = new FormData();

      formData.append("file", compressedFile);

      const uploadResponse = await adminApi.post("/uploads", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const imageUrl = uploadResponse.data.secure_url;

      await adminApi.post(`/products/${productId}/colors/${colorId}/images`, {
        imageUrl,
      });

      await onRefresh();
    } catch (error) {
      console.error("Error subiendo imagen:", error);
    } finally {
      setUploadingColorId(null);
    }
  };

  return (
    <section className="rounded-xl border bg-white p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold">Colores</h2>

        <p className="mt-1 text-sm text-gray-500">
          Define los colores disponibles para este producto.
        </p>
      </div>

      <div className="mb-6 flex max-w-md gap-2">
        <Input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Ej. Negro"
        />

        <Button onClick={createColor} disabled={loading || !name.trim()}>
          <Plus className="mr-2 h-4 w-4" />
          Agregar
        </Button>
      </div>

      {colors.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center text-sm text-gray-500">
          Este producto todavía no tiene colores.
        </div>
      ) : (
        <div className="space-y-3">
          {colors.map((color) => (
            <div key={color.id} className="rounded-lg border p-4">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="font-medium">{color.name}</p>

                  <p className="text-sm text-gray-500">
                    {color.images.length}{" "}
                    {color.images.length === 1 ? "imagen" : "imágenes"}
                  </p>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => deleteColor(color.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              <div className="mb-4">
                <label className="inline-flex cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingColorId === color.id}
                    onChange={(event) => {
                      const file = event.target.files?.[0];

                      if (!file) return;

                      uploadColorImage(color.id, file);

                      event.target.value = "";
                    }}
                  />

                  <span className="inline-flex items-center rounded-md border px-3 py-2 text-sm font-medium transition hover:bg-gray-50">
                    <Plus className="mr-2 h-4 w-4" />

                    {uploadingColorId === color.id
                      ? "Subiendo..."
                      : "Agregar imagen"}
                  </span>
                </label>
              </div>

              {color.images.length === 0 ? (
                <div className="rounded-md border border-dashed p-6 text-center text-sm text-gray-500">
                  Este color todavía no tiene imágenes.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {color.images.map((image) => (
                    <div
                      key={image.id}
                      className="group relative overflow-hidden rounded-lg border bg-gray-50"
                    >
                      <div className="relative aspect-square w-full">
                        <Image
                          src={image.imageUrl}
                          alt={color.name}
                          width={300}
                          height={300}
                          className="aspect-square w-full object-contain p-2"
                        />
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => deleteColorImage(color.id, image.id)}
                        className="absolute right-2 top-2 opacity-0 transition-opacity group-hover:opacity-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
