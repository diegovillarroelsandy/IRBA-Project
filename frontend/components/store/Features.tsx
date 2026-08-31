import { Truck, ShieldCheck, Building2, Wrench } from "lucide-react";

const items = [
  {
    icon: Truck,
    title: "Envíos",
    text: "Cobertura nacional.",
  },
  {
    icon: ShieldCheck,
    title: "Garantía",
    text: "Productos certificados.",
  },
  {
    icon: Building2,
    title: "Empresas",
    text: "Soluciones corporativas.",
  },
  {
    icon: Wrench,
    title: "Calidad",
    text: "Acero de alta resistencia.",
  },
];

export default function Features() {
  return (
    <section className="bg-gray-50 py-20">
      <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-8 px-6">
        {items.map((item) => (
          <div
            key={item.title}
            className="rounded-2xl bg-white p-8 shadow-sm hover:shadow-xl transition"
          >
            <item.icon className="text-blue-600 mb-5" />

            <h3 className="font-bold text-lg">{item.title}</h3>

            <p className="text-gray-600 mt-2">{item.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
