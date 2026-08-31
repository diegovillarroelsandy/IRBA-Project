export default function ContactCTA() {
  return (
    <section className="py-24">
      <div className="max-w-5xl mx-auto bg-blue-600 rounded-3xl text-center text-white px-10 py-20">
        <h2 className="text-4xl font-black">¿Listo para comenzar?</h2>

        <p className="mt-6 text-lg opacity-90">
          Nuestro equipo está preparado para ayudarte.
        </p>

        <a
          href="https://wa.me/59170000000"
          target="_blank"
          className="inline-block mt-10 bg-white text-blue-700 px-8 py-4 rounded-xl font-semibold hover:scale-105 transition"
        >
          Solicitar cotización
        </a>
      </div>
    </section>
  );
}
