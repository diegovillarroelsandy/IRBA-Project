import { Phone, Mail, MapPin, Clock } from "lucide-react";

const baseCards = [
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

/** 59170000000 -> "+591 70000000" (código de país + 8 dígitos locales). */
function formatPhone(number: string) {
  if (number.length <= 8) return number;
  return `+${number.slice(0, -8)} ${number.slice(-8)}`;
}

export default function ContactCards({ phone }: { phone: string | null }) {
  const cards = [
    ...(phone
      ? [{ icon: Phone, title: "Teléfono", value: formatPhone(phone) }]
      : []),
    ...baseCards,
  ];

  return (
    <section className="-mt-14">
      <div
        className={`max-w-7xl mx-auto grid md:grid-cols-2 gap-6 px-6 ${
          cards.length === 4 ? "xl:grid-cols-4" : "md:grid-cols-3"
        }`}
      >
        {cards.map((card) => (
          <div
            key={card.title}
            className="bg-white rounded-2xl p-8 shadow-lg hover:-trangray-y-2 transition"
          >
            <card.icon className="mb-5 text-gray-950" />

            <h3 className="font-bold">{card.title}</h3>

            <p className="mt-2 text-gray-500">{card.value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
