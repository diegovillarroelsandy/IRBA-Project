import ContactHero from "@/components/contact/ContactHero";
import ContactCards from "@/components/contact/ContactCards";
import ContactForm from "@/components/contact/ContactForm";
import ContactMap from "@/components/contact/ContactMap";
import ContactFAQ from "@/components/contact/ContactFAQ";
import ContactCTA from "@/components/contact/ContactCTA";

export default function ContactPage() {
  return (
    <main className="bg-slate-50">
      <ContactHero />

      <ContactCards />

      <section className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 px-6 py-20">
        <ContactForm />
        <ContactMap />
      </section>

      <ContactFAQ />

      <ContactCTA />
    </main>
  );
}
