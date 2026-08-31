"use client";

import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";

export default function ContactFAQ() {
  return (
    <section className="py-24 bg-white">
      <div className="max-w-4xl mx-auto px-6">
        <h2 className="text-4xl font-black text-center mb-3">
          Preguntas Frecuentes
        </h2>

        <p className="text-center text-slate-500 mb-14">
          Respondemos las dudas más comunes de nuestros clientes.
        </p>

        <Accordion>
          <AccordionItem value="1">
            <AccordionTrigger>
              ¿Realizan envíos a todo el país?
            </AccordionTrigger>

            <AccordionContent>
              Sí. Coordinamos envíos a diferentes ciudades de Bolivia mediante
              empresas de transporte confiables.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="2">
            <AccordionTrigger>
              ¿Fabrican muebles personalizados?
            </AccordionTrigger>

            <AccordionContent>
              Sí. Fabricamos muebles metálicos según las necesidades de cada
              cliente, adaptándonos a medidas, materiales y acabados.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="3">
            <AccordionTrigger>¿Trabajan con empresas?</AccordionTrigger>

            <AccordionContent>
              Sí. Atendemos proyectos para oficinas, instituciones, industrias,
              comercios y clientes particulares.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="4">
            <AccordionTrigger>¿Cuánto tarda la fabricación?</AccordionTrigger>

            <AccordionContent>
              El tiempo depende del tipo y cantidad de muebles solicitados. Al
              recibir tu consulta te enviaremos una cotización con el plazo
              estimado.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="5">
            <AccordionTrigger>
              ¿Los productos cuentan con garantía?
            </AccordionTrigger>

            <AccordionContent>
              Sí. Todos nuestros productos son revisados antes de la entrega y
              cuentan con garantía por defectos de fabricación.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </section>
  );
}
