"use client";

import { useState } from "react";
import { Power, PowerOff, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { adminApi } from "@/lib/admin-api";

import type {
  ProductConfiguration,
  ProductOption,
} from "@/types/product-configuration";

interface ProductConfigurationsSectionProps {
  productId: number;
  options: ProductOption[];
  configurations: ProductConfiguration[];
  onRefresh: () => Promise<void>;
}

export default function ProductConfigurationsSection({
  productId,
  options,
  configurations,
  onRefresh,
}: ProductConfigurationsSectionProps) {
  const [selectedValues, setSelectedValues] = useState<Record<number, number>>(
    {},
  );

  const [price, setPrice] = useState("");
  const [loading, setLoading] = useState(false);

  const handleValueChange = (optionId: number, valueId: string | null) => {
    if (valueId === null) return;

    setSelectedValues((prev) => ({
      ...prev,
      [optionId]: Number(valueId),
    }));
  };

  const createConfiguration = async () => {
    const optionValueIds = options.map((option) => selectedValues[option.id]);

    const allSelected = optionValueIds.every(Boolean);

    if (!allSelected || !price) return;

    try {
      setLoading(true);

      await adminApi.post(`/products/${productId}/configurations`, {
        price: Number(price),
        optionValueIds,
      });

      setSelectedValues({});
      setPrice("");

      await onRefresh();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (configurationId: number) => {
    try {
      await adminApi.patch(
        `/products/${productId}/configurations/${configurationId}/status`,
      );

      await onRefresh();
    } catch (error) {
      console.error(error);
    }
  };

  const allOptionsSelected = options.every(
    (option) => selectedValues[option.id],
  );

  return (
    <section className="rounded-xl border bg-white p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold">Configuraciones</h2>

        <p className="mt-1 text-sm text-gray-500">
          Define las combinaciones válidas y el precio exacto de cada una.
        </p>
      </div>

      {options.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center text-sm text-gray-500">
          Primero debes crear opciones y valores.
        </div>
      ) : (
        <>
          <div className="mb-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {options.map((option) => (
              <div key={option.id}>
                <label className="mb-2 block text-sm font-medium">
                  {option.name}
                </label>

                <Select
                  value={
                    selectedValues[option.id]
                      ? String(selectedValues[option.id])
                      : ""
                  }
                  onValueChange={(value) => handleValueChange(option.id, value)}
                >
                  <SelectTrigger>
                    <SelectValue>
                      {selectedValues[option.id]
                        ? option.values.find(
                            (value) => value.id === selectedValues[option.id],
                          )?.value
                        : `Seleccionar ${option.name}`}
                    </SelectValue>
                  </SelectTrigger>

                  <SelectContent>
                    {option.values.map((value) => (
                      <SelectItem key={value.id} value={String(value.id)}>
                        {value.value}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ))}

            <div>
              <label className="mb-2 block text-sm font-medium">Precio</label>

              <Input
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                placeholder="Ej. 200"
              />
            </div>
          </div>

          <Button
            onClick={createConfiguration}
            disabled={loading || !allOptionsSelected || !price}
          >
            Crear configuración
          </Button>
        </>
      )}

      {configurations.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center text-sm text-gray-500">
          No existen configuraciones todavía.
        </div>
      ) : (
        <div className="space-y-3">
          {configurations.map((configuration) => (
            <div
              key={configuration.id}
              className="flex flex-col gap-4 rounded-lg border p-4 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <div className="flex flex-wrap gap-2">
                  {configuration.options.map((item) => (
                    <span
                      key={item.id}
                      className="rounded-md border px-2 py-1 text-sm"
                    >
                      {item.option.name}: {item.optionValue.value}
                    </span>
                  ))}
                </div>

                <p className="mt-3 text-lg font-semibold">
                  Bs {Number(configuration.price).toFixed(2)}
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  {configuration.isActive ? "Activa" : "Inactiva"}
                </p>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => toggleStatus(configuration.id)}
              >
                {configuration.isActive ? (
                  <>
                    <PowerOff className="mr-2 h-4 w-4" />
                    Desactivar
                  </>
                ) : (
                  <>
                    <Power className="mr-2 h-4 w-4" />
                    Activar
                  </>
                )}
              </Button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
