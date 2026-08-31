import Link from "next/link";

export default function CTA() {
  return (
    <section className="bg-blue-600 py-20">
      <div className="max-w-5xl mx-auto text-center text-white px-6">
        <h2 className="text-4xl font-black">¿Necesitas equipar tu oficina?</h2>

        <p className="mt-6 text-lg opacity-90">
          Solicita una cotización personalizada.
        </p>

        <Link
          href="/"
          className="inline-block mt-10 rounded-lg bg-white px-8 py-3 text-blue-600 font-semibold"
        >
          Solicitar cotización
        </Link>
      </div>
    </section>
  );
}
