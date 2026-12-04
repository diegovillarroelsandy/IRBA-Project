import type { Metadata } from "next";
import ContactHero from "@/components/contact/ContactHero";
import ContactCards from "@/components/contact/ContactCards";
import ContactForm from "@/components/contact/ContactForm";
import ContactMap from "@/components/contact/ContactMap";
import ContactFAQ from "@/components/contact/ContactFAQ";
import ContactCTA from "@/components/contact/ContactCTA";
import { storeGet } from "@/lib/store-api";
import type { StoreSettings } from "@/types/settings";

export const metadata: Metadata = {
  title: "Contacto",
  description:
    "Escríbenos por WhatsApp o visítanos. Cotizaciones de muebles metálicos a medida.",
};

export default async function ContactPage() {
  const settings = await storeGet<StoreSettings | null>("/settings", null);

  return (
    <main className="bg-gray-50">
      <ContactHero />

      <ContactCards phone={settings?.whatsappNumber ?? null} />

      <section
        id="formulario"
        className="max-w-7xl mx-auto grid scroll-mt-20 lg:grid-cols-2 gap-12 px-6 py-20"
      >
        <ContactForm whatsappNumber={settings?.whatsappNumber ?? null} />
        <ContactMap />
      </section>

      <ContactFAQ />

      <ContactCTA />
    </main>
  );
}
