import { storeGet } from "@/lib/store-api";
import { whatsappLink } from "@/lib/format";
import type { StoreSettings } from "@/types/settings";
export default async function ContactCTA() {
  const settings = await storeGet<StoreSettings | null>("/settings", null);
  const href =
    whatsappLink(settings?.whatsappNumber, settings?.whatsappMessage) ??
    "/contact#formulario";

  return (
    <section className="px-4 py-20 sm:px-6 lg:py-24">
      <div className="mx-auto max-w-5xl rounded-[2rem] bg-gray-950 px-6 py-16 text-center text-white sm:px-10 lg:py-20">
        <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
          ¿Listo para comenzar?
        </h2>

        <p className="mt-4 text-lg text-gray-400">
          Nuestro equipo está preparado para ayudarte.
        </p>

        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-10 inline-flex rounded-full bg-white px-8 py-4 text-sm font-semibold text-gray-950 transition hover:bg-gray-100"
        >
          Solicitar cotización
        </a>
      </div>
    </section>
  );
}
