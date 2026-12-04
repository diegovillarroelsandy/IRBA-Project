"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";

import type { StoreSettings } from "@/types/settings";

const STORAGE_KEY = "irba-popup-seen";
// Páginas donde el pop-up estorbaría.
const HIDDEN_ON = ["/admin", "/login", "/checkout", "/cart"];

type PopupContent = Pick<
  StoreSettings,
  | "popupTitle"
  | "popupText"
  | "popupImageUrl"
  | "popupButtonText"
  | "popupButtonUrl"
>;

/** Contenido del pop-up; también se usa como vista previa en el admin. */
export function AnnouncementCard({
  content,
  onClose,
  onAction,
}: {
  content: PopupContent;
  onClose?: () => void;
  onAction?: () => void;
}) {
  const {
    popupTitle,
    popupText,
    popupImageUrl,
    popupButtonText,
    popupButtonUrl,
  } = content;
  const isExternal = popupButtonUrl?.startsWith("http");

  return (
    <div className="relative overflow-hidden rounded-3xl bg-white shadow-2xl">
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar aviso"
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-gray-700 shadow-sm backdrop-blur transition hover:bg-white hover:text-gray-950"
        >
          <X className="h-4 w-4" />
        </button>
      )}

      {popupImageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={popupImageUrl}
          alt=""
          className="block max-h-[45vh] w-full bg-gray-100 object-cover"
        />
      )}

      {(popupTitle || popupText || popupButtonText) && (
        <div className="p-6 sm:p-8">
          {popupTitle && (
            <h2 className="pr-8 text-2xl font-black tracking-tight text-gray-950">
              {popupTitle}
            </h2>
          )}

          {popupText && (
            <p className="mt-3 whitespace-pre-line text-sm leading-6 text-gray-600">
              {popupText}
            </p>
          )}

          {popupButtonText && popupButtonUrl && (
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              {isExternal ? (
                <a
                  href={popupButtonUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onAction}
                  className="inline-flex items-center justify-center rounded-full bg-gray-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-gray-800"
                >
                  {popupButtonText}
                </a>
              ) : (
                <Link
                  href={popupButtonUrl}
                  onClick={onAction}
                  className="inline-flex items-center justify-center rounded-full bg-gray-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-gray-800"
                >
                  {popupButtonText}
                </Link>
              )}

              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full px-6 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
                >
                  Ahora no
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function AnnouncementPopup({
  settings,
}: {
  settings: StoreSettings | null;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const version = settings?.updatedAt ?? "";
  const hidden = HIDDEN_ON.some((path) => pathname.startsWith(path));

  useEffect(() => {
    if (!settings?.popupEnabled || hidden) return;

    let seen: string | null = null;
    try {
      seen = localStorage.getItem(STORAGE_KEY);
    } catch {
      // Sin acceso a localStorage: se muestra igual.
    }
    // Se muestra una vez por cada versión del aviso guardada en el admin.
    if (seen === version) return;

    const timer = setTimeout(() => setOpen(true), 1200);
    return () => clearTimeout(timer);
  }, [settings?.popupEnabled, hidden, version]);

  if (!settings?.popupEnabled) return null;

  const dismiss = () => {
    setOpen(false);
    try {
      localStorage.setItem(STORAGE_KEY, version);
    } catch {
      // Ignorar
    }
  };

  return (
    <Dialog.Root
      open={open && !hidden}
      onOpenChange={(next) => {
        if (!next) dismiss();
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[70] bg-gray-950/50 backdrop-blur-[2px] transition-opacity duration-300 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-[71] max-h-[90dvh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto outline-none transition-all duration-300 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
          <Dialog.Title className="sr-only">
            {settings.popupTitle || "Aviso de la tienda"}
          </Dialog.Title>
          <AnnouncementCard
            content={settings}
            onClose={dismiss}
            onAction={dismiss}
          />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
