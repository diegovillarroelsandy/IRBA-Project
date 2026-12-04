"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { toast } from "sonner";
import { ExternalLink, ImagePlus, Trash2 } from "lucide-react";

import { adminApi } from "@/lib/admin-api";
import { compressImage } from "@/lib/image-utils";
import { whatsappLink } from "@/lib/format";
import { AnnouncementCard } from "@/components/store/AnnouncementPopup";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";
import type { StoreSettings } from "@/types/settings";

interface FormState {
  whatsappNumber: string;
  whatsappMessage: string;
  popupEnabled: boolean;
  popupTitle: string;
  popupText: string;
  popupImageUrl: string;
  popupButtonText: string;
  popupButtonUrl: string;
}

const EMPTY_FORM: FormState = {
  whatsappNumber: "",
  whatsappMessage: "",
  popupEnabled: false,
  popupTitle: "",
  popupText: "",
  popupImageUrl: "",
  popupButtonText: "",
  popupButtonUrl: "",
};

function toForm(settings: StoreSettings): FormState {
  return {
    whatsappNumber: settings.whatsappNumber ?? "",
    whatsappMessage: settings.whatsappMessage ?? "",
    popupEnabled: settings.popupEnabled,
    popupTitle: settings.popupTitle ?? "",
    popupText: settings.popupText ?? "",
    popupImageUrl: settings.popupImageUrl ?? "",
    popupButtonText: settings.popupButtonText ?? "",
    popupButtonUrl: settings.popupButtonUrl ?? "",
  };
}

function errorMessage(error: unknown, fallback: string) {
  if (isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message.join(". ");
    if (typeof message === "string") return message;
  }
  return fallback;
}

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-gray-500 focus:ring-2 focus:ring-gray-900/10";

function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-gray-800"
      >
        {label}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-xs text-gray-500">{hint}</p>}
    </div>
  );
}

export default function AdminSettingsPage() {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    adminApi
      .get<StoreSettings>("/settings")
      .then(({ data }) => setForm(toForm(data)))
      .catch((error) =>
        toast.error(errorMessage(error, "No se pudo cargar la configuración.")),
      )
      .finally(() => setLoading(false));
  }, []);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const handleImage = async (file: File | undefined) => {
    if (!file) return;

    try {
      setUploading(true);
      const compressed = await compressImage(file, 1200, 0.85);
      const formData = new FormData();
      formData.append("file", compressed);

      const { data } = await adminApi.post("/uploads", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      set("popupImageUrl", data.secure_url);
    } catch (error) {
      toast.error(errorMessage(error, "No se pudo subir la imagen."));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Textos vacíos se envían como null para borrar el valor guardado.
    const orNull = (value: string) => value.trim() || null;

    try {
      setSaving(true);
      const { data } = await adminApi.patch<StoreSettings>("/settings", {
        whatsappNumber: orNull(form.whatsappNumber.replace(/\D/g, "")),
        whatsappMessage: orNull(form.whatsappMessage),
        popupEnabled: form.popupEnabled,
        popupTitle: orNull(form.popupTitle),
        popupText: orNull(form.popupText),
        popupImageUrl: orNull(form.popupImageUrl),
        popupButtonText: orNull(form.popupButtonText),
        popupButtonUrl: orNull(form.popupButtonUrl),
      });

      setForm(toForm(data));
      toast.success(
        "Configuración guardada. Los cambios ya se ven en la tienda.",
      );
    } catch (error) {
      toast.error(errorMessage(error, "No se pudo guardar la configuración."));
    } finally {
      setSaving(false);
    }
  };

  const testLink = whatsappLink(
    form.whatsappNumber.replace(/\D/g, ""),
    form.whatsappMessage.trim(),
  );

  const hasPopupContent =
    form.popupTitle.trim() || form.popupText.trim() || form.popupImageUrl;

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="h-10 w-64 animate-pulse rounded-lg bg-gray-100" />
        <div className="h-64 animate-pulse rounded-xl bg-gray-100" />
        <div className="h-96 animate-pulse rounded-xl bg-gray-100" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-950">
            Configuración de la tienda
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Botón de WhatsApp y aviso emergente que ven los clientes.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving || uploading}
          className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:opacity-50"
        >
          {saving ? "Guardando..." : "Guardar cambios"}
        </button>
      </div>

      {/* WhatsApp */}
      <section className="mt-8 rounded-xl border border-gray-200 bg-white">
        <header className="flex items-center gap-3 border-b border-gray-200 px-6 py-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366] text-white">
            <WhatsAppIcon className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-semibold text-gray-950">WhatsApp flotante</h2>
            <p className="text-xs text-gray-500">
              Si dejas el número vacío, el botón no se muestra.
            </p>
          </div>
        </header>

        <div className="grid gap-5 p-6 md:grid-cols-2">
          <Field
            id="whatsapp-number"
            label="Número de WhatsApp"
            hint="Con código de país y sin espacios ni signos. Ej.: 59170000000"
          >
            <input
              id="whatsapp-number"
              inputMode="numeric"
              value={form.whatsappNumber}
              onChange={(event) =>
                set("whatsappNumber", event.target.value.replace(/\D/g, ""))
              }
              maxLength={15}
              placeholder="59170000000"
              className={inputClass}
            />
          </Field>

          <Field
            id="whatsapp-message"
            label="Mensaje inicial (opcional)"
            hint="Texto que aparece escrito al abrir el chat."
          >
            <input
              id="whatsapp-message"
              value={form.whatsappMessage}
              onChange={(event) => set("whatsappMessage", event.target.value)}
              maxLength={300}
              placeholder="Hola IRBA, quiero información sobre..."
              className={inputClass}
            />
          </Field>

          {testLink && (
            <a
              href={testLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-gray-700 underline-offset-4 hover:underline md:col-span-2"
            >
              Probar enlace
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </section>

      {/* Pop-up */}
      <section className="mt-6 rounded-xl border border-gray-200 bg-white">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 px-6 py-4">
          <div>
            <h2 className="font-semibold text-gray-950">
              Pop-up de avisos y ofertas
            </h2>
            <p className="text-xs text-gray-500">
              Cada cliente lo ve una vez. Si guardas cambios, se vuelve a
              mostrar.
            </p>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-3">
            <span className="text-sm font-medium text-gray-700">
              {form.popupEnabled ? "Activo" : "Inactivo"}
            </span>
            <input
              type="checkbox"
              role="switch"
              checked={form.popupEnabled}
              onChange={(event) => set("popupEnabled", event.target.checked)}
              className="peer sr-only"
            />
            <span className="relative h-6 w-11 rounded-full bg-gray-200 transition after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:bg-emerald-500 peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-gray-900/20" />
          </label>
        </header>

        <div className="grid gap-8 p-6 lg:grid-cols-[1fr_380px]">
          <div className="space-y-5">
            <Field id="popup-title" label="Título">
              <input
                id="popup-title"
                value={form.popupTitle}
                onChange={(event) => set("popupTitle", event.target.value)}
                maxLength={120}
                placeholder="¡Ofertas de fin de año!"
                className={inputClass}
              />
            </Field>

            <Field id="popup-text" label="Texto">
              <textarea
                id="popup-text"
                rows={4}
                value={form.popupText}
                onChange={(event) => set("popupText", event.target.value)}
                maxLength={2000}
                placeholder="Hasta 20% de descuento en archivadores y estantes metálicos."
                className={`${inputClass} resize-y`}
              />
            </Field>

            <div>
              <p className="mb-1.5 text-sm font-medium text-gray-800">
                Imagen (opcional)
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => handleImage(event.target.files?.[0])}
              />

              {form.popupImageUrl ? (
                <div className="flex items-center gap-4 rounded-lg border border-gray-200 p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={form.popupImageUrl}
                    alt="Imagen del pop-up"
                    className="h-16 w-24 rounded-md bg-gray-100 object-cover"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                    >
                      {uploading ? "Subiendo..." : "Cambiar"}
                    </button>
                    <button
                      type="button"
                      onClick={() => set("popupImageUrl", "")}
                      className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Quitar
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="flex w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-200 px-4 py-8 text-sm text-gray-500 transition hover:border-gray-400 hover:text-gray-700 disabled:opacity-50"
                >
                  <ImagePlus className="h-6 w-6" />
                  {uploading ? "Subiendo imagen..." : "Subir imagen"}
                  <span className="text-xs text-gray-400">
                    Recomendado: horizontal, 1200 × 750 px
                  </span>
                </button>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="popup-button-text" label="Texto del botón (opcional)">
                <input
                  id="popup-button-text"
                  value={form.popupButtonText}
                  onChange={(event) =>
                    set("popupButtonText", event.target.value)
                  }
                  maxLength={60}
                  placeholder="Ver ofertas"
                  className={inputClass}
                />
              </Field>

              <Field
                id="popup-button-url"
                label="Enlace del botón"
                hint="Ruta de la tienda (/offers) o URL completa."
              >
                <input
                  id="popup-button-url"
                  value={form.popupButtonUrl}
                  onChange={(event) =>
                    set("popupButtonUrl", event.target.value)
                  }
                  maxLength={500}
                  placeholder="/offers"
                  className={inputClass}
                />
              </Field>
            </div>
          </div>

          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">
              Vista previa
            </p>
            <div
              className="pointer-events-none rounded-xl bg-gray-950/50 p-5"
              aria-hidden="true"
            >
              {hasPopupContent ? (
                <AnnouncementCard
                  content={{
                    popupTitle: form.popupTitle.trim() || null,
                    popupText: form.popupText.trim() || null,
                    popupImageUrl: form.popupImageUrl || null,
                    popupButtonText: form.popupButtonText.trim() || null,
                    popupButtonUrl: form.popupButtonUrl.trim() || null,
                  }}
                />
              ) : (
                <p className="rounded-2xl bg-white/90 px-6 py-12 text-center text-sm text-gray-500">
                  Agrega un título, texto o imagen para ver el pop-up.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </form>
  );
}
