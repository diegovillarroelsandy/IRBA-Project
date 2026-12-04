import { Building2, ShieldCheck, Truck, Wrench } from "lucide-react";

const items = [
  {
    icon: Wrench,
    title: "Acero de alta resistencia",
    text: "Estructuras soldadas y reforzadas para uso intensivo.",
  },
  {
    icon: ShieldCheck,
    title: "Garantía de fábrica",
    text: "Respaldamos cada pieza que sale de nuestro taller.",
  },
  {
    icon: Building2,
    title: "Proyectos corporativos",
    text: "Equipamiento completo para oficinas y empresas.",
  },
  {
    icon: Truck,
    title: "Envíos nacionales",
    text: "Coordinamos la entrega hasta tu espacio.",
  },
];

export default function Features() {
  return (
    <section className="bg-gray-50">
      <div className="mx-auto grid max-w-7xl gap-px overflow-hidden px-4 py-16 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.title} className="p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-gray-950 shadow-sm ring-1 ring-gray-200">
              <item.icon className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <h3 className="mt-5 font-semibold text-gray-950">{item.title}</h3>
            <p className="mt-2 text-sm leading-6 text-gray-600">{item.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
