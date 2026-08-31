"use client";
import ProductColorsSection from "@/components/product/ProductColorSection";
import ProductOptionsSection from "@/components/product/ProductOptionsSection";
import ProductConfigurationsSection from "@/components/product/ProductConfigurationsSection";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { adminApi } from "@/lib/admin-api";
import type {
  ProductColor,
  ProductConfiguration,
  ProductOption,
} from "@/types/product-configuration";

export default function ProductConfigurationsPage() {
  const params = useParams();
  const productId = Number(params.id);

  const [colors, setColors] = useState<ProductColor[]>([]);
  const [options, setOptions] = useState<ProductOption[]>([]);
  const [configurations, setConfigurations] = useState<ProductConfiguration[]>(
    [],
  );

  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);

      const [colorsResponse, optionsResponse, configurationsResponse] =
        await Promise.all([
          adminApi.get(`/products/${productId}/colors`),
          adminApi.get(`/products/${productId}/options`),
          adminApi.get(`/products/${productId}/configurations`),
        ]);

      setColors(colorsResponse.data);
      setOptions(optionsResponse.data);
      setConfigurations(configurationsResponse.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!productId) return;

    loadData();
  }, [productId]);

  if (loading) {
    return (
      <main className="max-w-7xl mx-auto p-6">Cargando configuración...</main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto p-6">
      <h1 className="text-4xl font-bold mb-8">Configuración del producto</h1>

      <div className="space-y-8">
        <section>
          <h2 className="text-2xl font-semibold mb-4">Colores</h2>

          <ProductColorsSection
            productId={productId}
            colors={colors}
            onRefresh={loadData}
          />
        </section>

        <ProductOptionsSection
          productId={productId}
          options={options}
          onRefresh={loadData}
        />

        <ProductConfigurationsSection
          productId={productId}
          options={options}
          configurations={configurations}
          onRefresh={loadData}
        />
      </div>
    </main>
  );
}
