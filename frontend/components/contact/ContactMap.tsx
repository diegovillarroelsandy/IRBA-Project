export default function ContactMap() {
  return (
    <div className="relative">
      <iframe
        src="https://www.google.com/maps/embed?pb=..."
        className="rounded-3xl w-full h-[600px] shadow-xl border"
        loading="lazy"
      />

      <div className="absolute bottom-6 left-6 bg-white rounded-2xl shadow-xl p-6">
        <h3 className="font-bold">IRBA</h3>

        <p className="text-gray-500 mt-2">Cochabamba, Bolivia</p>

        <a
          target="_blank"
          href="https://maps.google.com"
          className="mt-4 inline-block font-semibold text-gray-950 underline underline-offset-4"
        >
          Cómo llegar →
        </a>
      </div>
    </div>
  );
}
