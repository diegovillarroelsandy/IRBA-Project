import { MessageCircle } from "lucide-react";

export default function ContactHero() {
  return (
    <section className="bg-gradient-to-r from-blue-700 to-blue-500 text-white">
      <div className="max-w-7xl mx-auto px-6 py-28 text-center">
        <h1 className="text-6xl font-black">Hablemos de tu proyecto</h1>

        <p className="mt-6 text-xl opacity-90 max-w-3xl mx-auto">
          Fabricamos muebles metálicos para oficinas, empresas y hogares.
        </p>

        <a
          href="https://wa.me/59170000000"
          target="_blank"
          className="inline-flex items-center gap-3 mt-10 bg-white text-blue-700 px-8 py-4 rounded-xl font-semibold hover:scale-105 transition"
        >
          <MessageCircle />
          WhatsApp
        </a>
      </div>
    </section>
  );
}
