"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingBag, X } from "lucide-react";

import { useCart } from "@/components/store/CartProvider";

const links = [
  { href: "/", label: "Inicio" },
  { href: "/catalog", label: "Catálogo" },
  { href: "/categories", label: "Categorías" },
  { href: "/offers", label: "Ofertas" },
  { href: "/contact", label: "Contacto" },
];

export default function Navbar() {
  const { itemCount, openCart } = useCart();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  // El panel de administración tiene su propia navegación (Sidebar).
  if (pathname.startsWith("/admin")) return null;

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="flex items-baseline gap-2"
        >
          <span className="text-xl font-black tracking-[0.2em] text-gray-950">
            IRBA
          </span>
          <span className="hidden text-[11px] font-medium uppercase tracking-[0.18em] text-gray-400 lg:inline">
            Muebles metálicos
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                isActive(href)
                  ? "bg-gray-100 text-gray-950"
                  : "text-gray-600 hover:text-gray-950"
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <Link
            href="/login"
            className="hidden rounded-full px-4 py-2 text-sm font-medium text-gray-600 transition hover:text-gray-950 sm:inline-flex"
          >
            Ingresar
          </Link>

          <button
            type="button"
            onClick={openCart}
            aria-label={`Abrir carrito, ${itemCount} artículos`}
            className="relative inline-flex h-10 items-center gap-2 rounded-full bg-gray-950 pl-3.5 pr-4 text-sm font-medium text-white transition hover:bg-gray-800"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Carrito</span>
            <span className="min-w-5 rounded-full bg-white/15 px-1.5 text-center text-xs font-semibold tabular-nums">
              {itemCount > 99 ? "99+" : itemCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-gray-700 transition hover:bg-gray-100 md:hidden"
          >
            {menuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-menu"
          className="border-t border-gray-200 bg-white px-4 pb-4 pt-2 md:hidden"
        >
          {[...links, { href: "/login", label: "Ingresar" }].map(
            ({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                className={`block rounded-lg px-3 py-3 text-base font-medium ${
                  isActive(href)
                    ? "bg-gray-100 text-gray-950"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                {label}
              </Link>
            ),
          )}
        </nav>
      )}
    </header>
  );
}
