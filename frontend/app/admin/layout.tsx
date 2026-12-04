"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Menu } from "lucide-react";

import Sidebar from "@/components/admin/Sidebar";
import { usePendingOrders } from "@/hooks/usePendingOrders";

function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const pendingOrders = usePendingOrders(() => router.push("/admin/orders"));

  // Cierra el menú móvil al navegar.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  return (
    <div className="min-h-dvh bg-gray-50 lg:flex">
      {/* Barra superior (solo móvil/tablet) */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/10 bg-gray-950 px-4 text-white lg:hidden">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Abrir menú"
          aria-expanded={menuOpen}
          className="relative -ml-2 rounded-lg p-2 transition hover:bg-white/10"
        >
          <Menu className="h-5 w-5" />
          {!!pendingOrders && (
            <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-amber-400" />
          )}
        </button>
        <span className="text-lg font-black tracking-[0.2em]">IRBA</span>
        <span className="w-9" />
      </header>

      {/* Fondo del menú móvil */}
      {menuOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-40 bg-gray-950/50 lg:hidden"
        />
      )}

      <Sidebar
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        pendingOrders={pendingOrders ?? 0}
      />

      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.replace("/login");
      return;
    }

    setAuthorized(true);
  }, [router]);

  if (!authorized) {
    return (
      <div className="flex h-screen items-center justify-center text-sm text-gray-500">
        Cargando...
      </div>
    );
  }

  return <AdminShell>{children}</AdminShell>;
}
