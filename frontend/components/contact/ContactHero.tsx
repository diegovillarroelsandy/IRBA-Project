import { storeGet } from "@/lib/store-api";
import { whatsappLink } from "@/lib/format";
import type { StoreSettings } from "@/types/settings";
import { MessageCircle } from "lucide-react";

export default async function ContactHero() {
  const settings = await storeGet<StoreSettings | null>("/settings", null);
  const href =
    whatsappLink(settings?.whatsappNumber, settings?.whatsappMessage) ??
    "/contact#formulario";

  return (
    <section className="relative overflow-hidden bg-gray-950 text-white">
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:48px_48px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gray-400">
          Contacto
        </p>
        <h1 className="mt-3 max-w-3xl text-4xl font-black tracking-tight sm:text-6xl">
          Hablemos de tu proyecto
        </h1>

        <p className="mt-6 max-w-2xl text-lg leading-8 text-gray-400">
          Fabricamos muebles metálicos para oficinas, empresas y hogares.
          Escríbenos y te respondemos con una propuesta a tu medida.
        </p>

        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-10 inline-flex items-center gap-3 rounded-full bg-white px-7 py-4 text-sm font-semibold text-gray-950 transition hover:bg-gray-100"
        >
          <MessageCircle className="h-5 w-5" />
          Escribir por WhatsApp
        </a>
      </div>
    </section>
  );
}
