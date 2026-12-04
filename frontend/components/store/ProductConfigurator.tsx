"use client";

import { useEffect, useMemo, useState } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import type {
  ProductConfiguration,
  ProductOption,
} from "@/types/product-configuration";
import PriceTag from "@/components/store/PriceTag";

interface ProductConfiguratorProps {
  options: ProductOption[];
  configurations: ProductConfiguration[];
  basePrice: number;
  discountPercent?: number;
  onConfigurationChange?: (configuration: ProductConfiguration | null) => void;
}

export default function ProductConfigurator({
  options,
  configurations,
  basePrice,
  discountPercent = 0,
  onConfigurationChange,
}: ProductConfiguratorProps) {
  const [selectedValues, setSelectedValues] = useState<Record<number, number>>(
    {},
  );
  const isValueAvailable = (optionId: number, valueId: number) => {
    return configurations.some((configuration) => {
      if (!configuration.isActive) return false;

      const selectedValueForOption = configuration.options.find(
        (item) => item.option.id === optionId,
      );

      if (
        !selectedValueForOption ||
        selectedValueForOption.optionValue.id !== valueId
      ) {
        return false;
      }

      return Object.entries(selectedValues).every(
        ([selectedOptionId, selectedValueId]) => {
          const numericOptionId = Number(selectedOptionId);

          if (numericOptionId === optionId) {
            return true;
          }

          return configuration.options.some(
            (item) =>
              item.option.id === numericOptionId &&
              item.optionValue.id === selectedValueId,
          );
        },
      );
    });
  };

  const selectedConfiguration = useMemo(() => {
    const selectedOptionIds = Object.keys(selectedValues);

    if (selectedOptionIds.length !== options.length) {
      return null;
    }

    return (
      configurations.find((configuration) => {
        if (!configuration.isActive) return false;

        if (configuration.options.length !== options.length) {
          return false;
        }

        return configuration.options.every((item) => {
          return selectedValues[item.option.id] === item.optionValue.id;
        });
      }) ?? null
    );
  }, [selectedValues, configurations, options.length]);

  useEffect(() => {
    onConfigurationChange?.(selectedConfiguration);
  }, [selectedConfiguration, onConfigurationChange]);
  const handleChange = (optionId: number, valueId: string) => {
    const newValueId = Number(valueId);

    setSelectedValues((prev) => {
      const next = {
        ...prev,
        [optionId]: newValueId,
      };

      for (const [currentOptionId, currentValueId] of Object.entries(next)) {
        const numericOptionId = Number(currentOptionId);

        if (numericOptionId === optionId) {
          continue;
        }

        const compatible = configurations.some((configuration) => {
          if (!configuration.isActive) return false;

          return (
            configuration.options.some(
              (item) =>
                item.option.id === optionId &&
                item.optionValue.id === newValueId,
            ) &&
            configuration.options.some(
              (item) =>
                item.option.id === numericOptionId &&
                item.optionValue.id === currentValueId,
            )
          );
        });

        if (!compatible) {
          delete next[numericOptionId];
        }
      }

      return next;
    });
  };

  if (options.length === 0) {
    return null;
  }

  return (
    <div className="space-y-6">
      {options.map((option) => (
        <div key={option.id}>
          <h2 className="mb-3 text-sm font-semibold">{option.name}</h2>

          <Select
            value={
              selectedValues[option.id]
                ? String(selectedValues[option.id])
                : null
            }
            onValueChange={(value) => {
              if (value === null) return;

              handleChange(option.id, String(value));
            }}
          >
            <SelectTrigger className="w-full">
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
                <SelectItem
                  key={value.id}
                  value={String(value.id)}
                  disabled={!isValueAvailable(option.id, value.id)}
                >
                  {value.value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ))}

      <div className="border-t pt-6">
        <p className="text-sm text-gray-500">Precio</p>

        <div className="mt-1">
          <PriceTag
            price={selectedConfiguration?.price ?? basePrice}
            discountPercent={discountPercent}
          />
        </div>

        {Object.keys(selectedValues).length === options.length &&
          !selectedConfiguration && (
            <p className="mt-2 text-sm text-red-600">
              Esta combinación no está disponible.
            </p>
          )}
      </div>
    </div>
  );
}
