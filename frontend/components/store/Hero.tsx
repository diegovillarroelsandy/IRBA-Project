import Link from "next/link";

export default function Hero() {
  return (
    <section className="max-w-7xl mx-auto grid lg:grid-cols-2 items-center gap-12 px-6 py-24">
      <div>
        <span className="rounded-full bg-blue-100 text-blue-700 px-4 py-1 text-sm font-semibold">
          Fabricantes de muebles metálicos
        </span>

        <h1 className="mt-6 text-6xl font-black leading-tight">
          Calidad, diseño y resistencia.
        </h1>

        <p className="mt-6 text-gray-600 text-lg leading-8">
          Equipamos oficinas, empresas y hogares con muebles metálicos
          fabricados para durar.
        </p>

        <div className="flex gap-4 mt-10">
          <Link
            href="/store/products"
            className="rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700 transition"
          >
            Ver catálogo
          </Link>

          <Link
            href="/"
            className="rounded-lg border px-6 py-3 hover:bg-gray-100 transition"
          >
            Contactar
          </Link>
        </div>
      </div>
    </section>
  );
}
