import Link from "next/link";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b bg-white/90 backdrop-blur">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
        <h1 className="text-2xl font-black tracking-wide">IRBA</h1>

        <nav className="hidden md:flex gap-8 text-sm font-medium">
          <Link href="/">Inicio</Link>

          <Link href="/catalog">Catálogo</Link>

          <Link href="/offers">Ofertas</Link>

          <Link href="/contact">Contacto</Link>

          <Link href="/categories">Categorías</Link>
        </nav>

        <Link
          href="/login"
          className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 transition"
        >
          Iniciar sesión
        </Link>
      </div>
    </header>
  );
}
