"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminApi } from "@/lib/admin-api";

import type { ProductOption } from "@/types/product-configuration";

interface ProductOptionsSectionProps {
  productId: number;
  options: ProductOption[];
  onRefresh: () => Promise<void>;
}

export default function ProductOptionsSection({
  productId,
  options,
  onRefresh,
}: ProductOptionsSectionProps) {
  const [optionName, setOptionName] = useState("");
  const [valueInputs, setValueInputs] = useState<Record<number, string>>({});

  const [loading, setLoading] = useState(false);

  const createOption = async () => {
    if (!optionName.trim()) return;

    try {
      setLoading(true);

      await adminApi.post(`/products/${productId}/options`, {
        name: optionName.trim(),
      });

      setOptionName("");

      await onRefresh();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const createValue = async (optionId: number) => {
    const value = valueInputs[optionId]?.trim();

    if (!value) return;

    try {
      await adminApi.post(`/products/${productId}/options/${optionId}/values`, {
        value,
      });

      setValueInputs((prev) => ({
        ...prev,
        [optionId]: "",
      }));

      await onRefresh();
    } catch (error) {
      console.error(error);
    }
  };

  const deleteOption = async (optionId: number) => {
    try {
      await adminApi.delete(`/products/${productId}/options/${optionId}`);

      await onRefresh();
    } catch (error) {
      console.error(error);
    }
  };

  const deleteValue = async (optionId: number, valueId: number) => {
    try {
      await adminApi.delete(
        `/products/${productId}/options/${optionId}/values/${valueId}`,
      );

      await onRefresh();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <section className="rounded-xl border bg-white p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold">Opciones</h2>

        <p className="mt-1 text-sm text-gray-500">
          Define las características configurables del producto.
        </p>
      </div>

      <div className="mb-6 flex max-w-md gap-2">
        <Input
          value={optionName}
          onChange={(event) => setOptionName(event.target.value)}
          placeholder="Ej. Cuerpos"
        />

        <Button onClick={createOption} disabled={loading || !optionName.trim()}>
          <Plus className="mr-2 h-4 w-4" />
          Agregar
        </Button>
      </div>

      {options.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center text-sm text-gray-500">
          Este producto todavía no tiene opciones.
        </div>
      ) : (
        <div className="space-y-4">
          {options.map((option) => (
            <div key={option.id} className="rounded-lg border p-4">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold">{option.name}</p>

                  <p className="text-sm text-gray-500">
                    {option.values.length}{" "}
                    {option.values.length === 1 ? "valor" : "valores"}
                  </p>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => deleteOption(option.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              <div className="mb-4 flex max-w-md gap-2">
                <Input
                  value={valueInputs[option.id] ?? ""}
                  onChange={(event) =>
                    setValueInputs((prev) => ({
                      ...prev,
                      [option.id]: event.target.value,
                    }))
                  }
                  placeholder={`Nuevo valor para ${option.name}`}
                />

                <Button
                  variant="outline"
                  onClick={() => createValue(option.id)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              {option.values.length === 0 ? (
                <p className="text-sm text-gray-500">Todavía no hay valores.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {option.values.map((value) => (
                    <div
                      key={value.id}
                      className="flex items-center gap-2 rounded-md border px-3 py-2"
                    >
                      <span className="text-sm">{value.value}</span>

                      <button
                        type="button"
                        onClick={() => deleteValue(option.id, value.id)}
                        className="text-gray-400 transition hover:text-red-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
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
