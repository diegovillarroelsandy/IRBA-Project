import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const stats = [
  { value: "100%", label: "Acero de fábrica" },
  { value: "A medida", label: "Colores y configuraciones" },
  { value: "Nacional", label: "Envíos a todo el país" },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-gray-200 bg-white">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:py-24">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-gray-200 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-gray-600">
            <span className="h-1.5 w-1.5 rounded-full bg-gray-950" />
            Fabricantes de muebles metálicos
          </p>

          <h1 className="mt-6 text-4xl font-black leading-[1.05] tracking-tight text-gray-950 sm:text-5xl lg:text-6xl">
            Muebles hechos en acero,
            <span className="block text-gray-400">pensados para durar.</span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-8 text-gray-600">
            Equipamos oficinas, empresas y hogares con piezas resistentes,
            configurables y con terminaciones cuidadas.
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href="/catalog"
              className="group inline-flex items-center gap-2 rounded-full bg-gray-950 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-gray-800"
            >
              Ver catálogo
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>

            <Link
              href="/contact"
              className="inline-flex items-center rounded-full border border-gray-300 px-6 py-3.5 text-sm font-semibold text-gray-900 transition hover:border-gray-950"
            >
              Solicitar cotización
            </Link>
          </div>

          <dl className="mt-14 grid max-w-xl grid-cols-3 gap-6 border-t border-gray-200 pt-8">
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt className="text-xs leading-5 text-gray-500">
                  {stat.label}
                </dt>
                <dd className="mt-1 text-base font-bold text-gray-950 sm:text-lg">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative">
          <div className="relative aspect-[4/3.4] overflow-hidden rounded-[2rem] bg-gradient-to-br from-gray-100 via-gray-50 to-gray-200">
            <div className="absolute inset-x-10 bottom-10 h-6 rounded-full bg-gray-950/10 blur-xl" />
            <Image
              src="/previews/mueble2.png"
              alt="Consola con base de acero inoxidable"
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-contain p-8 mix-blend-multiply sm:p-12"
            />
          </div>

          <div className="absolute -bottom-5 left-6 rounded-2xl border border-gray-200 bg-white px-5 py-4 shadow-lg shadow-gray-950/5 sm:left-10">
            <p className="text-xs uppercase tracking-[0.18em] text-gray-500">
              Fabricación propia
            </p>
            <p className="mt-1 text-sm font-semibold text-gray-950">
              Directo de fábrica a tu espacio
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
