import { Phone, Mail, MapPin, Clock } from "lucide-react";

const cards = [
  {
    icon: Phone,
    title: "Teléfono",
    value: "+591 70000000",
  },
  {
    icon: Mail,
    title: "Correo",
    value: "ventas@irba.com",
  },
  {
    icon: MapPin,
    title: "Dirección",
    value: "Cochabamba, Bolivia",
  },
  {
    icon: Clock,
    title: "Horario",
    value: "08:00 - 18:00",
  },
];

export default function ContactCards() {
  return (
    <section className="-mt-14">
      <div className="max-w-7xl mx-auto grid md:grid-cols-2 xl:grid-cols-4 gap-6 px-6">
        {cards.map((card) => (
          <div
            key={card.title}
            className="bg-white rounded-2xl p-8 shadow-lg hover:-translate-y-2 transition"
          >
            <card.icon className="text-blue-600 mb-5" />

            <h3 className="font-bold">{card.title}</h3>

            <p className="mt-2 text-slate-500">{card.value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
