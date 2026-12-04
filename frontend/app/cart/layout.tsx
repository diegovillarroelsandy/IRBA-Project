import type { Metadata } from "next";

// Página privada del usuario: no debe aparecer en buscadores.
export const metadata: Metadata = {
  title: "Mi carrito",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
