"use client";

import { Boxes, FolderTree, Package, Users } from "lucide-react";
import DashboardCard from "@/components/dashboard/DashboardCard";
import DashboardChartCard from "@/components/dashboard/DashboardChartCard";
import DashboardBarChart from "@/components/dashboard/DashboardBarChart";
import DashboardPieChart from "@/components/dashboard/DashboardPieChart";
import DashboardRecentMovements from "@/components/dashboard/DashboardRecentMovements";
import { MovementType } from "@/types/stock";
import DashboardLowStock from "@/components/dashboard/DashboardLowStock";
import { useCallback, useEffect, useState } from "react";
import { adminApi } from "@/lib/admin-api";
export default function DashboardPage() {
  interface RecentMovement {
    id: number;
    product: string;
    type: MovementType;
    quantity: number;
    date: string;
  }
  interface DashboardData {
    kpis: {
      products: number;
      categories: number;
      users: number;
      stock: number;
    };

    productsByCategory: any[];
    featuredProducts: any[];
    recentMovements: any[];
    lowStock: any[];
  }
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(
    null,
  );
  const [loadError, setLoadError] = useState(false);

  const fetchDashboard = useCallback(
    () =>
      adminApi
        .get<DashboardData>("/dashboard")
        .then(({ data }) => setDashboardData(data))
        .catch((error) => {
          console.error("Error cargando el dashboard:", error);
          setLoadError(true);
        }),
    [],
  );

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (loadError) {
    return (
      <main className="mx-auto max-w-7xl p-6">
        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
          <p className="font-semibold text-gray-950">
            No se pudo cargar el dashboard
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Verifica que el servidor esté disponible e inténtalo de nuevo.
          </p>
          <button
            type="button"
            onClick={() => {
              setLoadError(false);
              fetchDashboard();
            }}
            className="mt-6 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-800"
          >
            Reintentar
          </button>
        </div>
      </main>
    );
  }

  if (!dashboardData) {
    return (
      <main className="mx-auto max-w-7xl space-y-6 p-6">
        <div className="h-10 w-56 animate-pulse rounded-lg bg-gray-100" />
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-xl bg-gray-100"
            />
          ))}
        </div>
        <div className="h-80 animate-pulse rounded-xl bg-gray-100" />
      </main>
    );
  }

  return (
    <main className="space-y-8 p-6">
      <div>
        <h1 className="text-4xl font-bold">Dashboard</h1>

        <p className="text-muted-foreground mt-2">
          Resumen general del sistema ERP.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <DashboardCard
          title="Productos"
          value={dashboardData.kpis.products}
          description="Productos registrados"
          icon={<Package size={28} />}
          color="blue"
        />
        <DashboardCard
          title="Categorías"
          value={dashboardData.kpis.categories}
          description="Categorías activas"
          icon={<FolderTree size={28} />}
          color="orange"
        />
        <DashboardCard
          title="Usuarios"
          value={dashboardData.kpis.users}
          description="Usuarios registrados"
          icon={<Users size={28} />}
          color="violet"
        />
        <DashboardCard
          title="Stock Total"
          value={dashboardData.kpis.stock}
          description="Unidades disponibles"
          icon={<Boxes size={28} />}
          color="green"
        />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <DashboardChartCard
          title="Productos por categoría"
          subtitle="Distribución del catálogo"
        >
          <DashboardBarChart
            data={dashboardData.productsByCategory}
            xKey="category"
            dataKey="total"
          />
        </DashboardChartCard>
        <DashboardChartCard
          title="Productos destacados"
          subtitle="Productos destacados vs normales"
        >
          <DashboardPieChart
            data={dashboardData.featuredProducts}
            nameKey="name"
            dataKey="value"
          />
        </DashboardChartCard>
      </div>
      <DashboardRecentMovements movements={dashboardData.recentMovements} />
      <DashboardLowStock products={dashboardData.lowStock} />
    </main>
  );
}
