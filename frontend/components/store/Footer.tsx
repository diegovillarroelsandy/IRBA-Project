"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const shopLinks = [
  { href: "/catalog", label: "Catálogo" },
  { href: "/categories", label: "Categorías" },
  { href: "/offers", label: "Ofertas" },
  { href: "/cart", label: "Mi carrito" },
];

export default function Footer() {
  const pathname = usePathname();

  if (pathname.startsWith("/admin") || pathname === "/login") return null;

  return (
    <footer className="bg-gray-950 text-gray-400">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="text-xl font-black tracking-[0.2em] text-white">IRBA</p>
          <p className="mt-4 max-w-sm text-sm leading-6">
            Fabricamos muebles metálicos para oficinas, empresas y hogares.
            Acero resistente, acabados cuidados y atención directa de fábrica.
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">
            Tienda
          </p>
          <ul className="mt-4 space-y-3 text-sm">
            {shopLinks.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className="transition hover:text-white">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">
            Empresa
          </p>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <Link href="/contact" className="transition hover:text-white">
                Contacto
              </Link>
            </li>
            <li>
              <Link href="/contact" className="transition hover:text-white">
                Solicitar cotización
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-4 py-6 text-xs text-gray-500 sm:px-6">
          © {new Date().getFullYear()} IRBA. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}
