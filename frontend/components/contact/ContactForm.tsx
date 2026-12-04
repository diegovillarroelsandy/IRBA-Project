"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";
import { whatsappLink } from "@/lib/format";

const PROJECT_TYPES: Record<string, string> = {
  oficina: "Oficina",
  empresa: "Empresa",
  hogar: "Hogar",
  otro: "Otro",
};

interface Props {
  /** Número de WhatsApp de la tienda (configurable en Admin → Tienda). */
  whatsappNumber: string | null;
}

export default function ContactForm({ whatsappNumber }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [projectType, setProjectType] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim()) {
      toast.error("Ingresa tu nombre.");
      return;
    }

    if (!message.trim()) {
      toast.error("Cuéntanos qué necesitas.");
      return;
    }

    // Arma el mensaje con los datos del formulario y abre el chat.
    const header = [
      `Hola IRBA, soy ${name.trim()}.`,
      company.trim() ? `Empresa: ${company.trim()}` : null,
      projectType ? `Tipo de proyecto: ${PROJECT_TYPES[projectType]}` : null,
    ];
    const contact = [
      email.trim() ? `Correo: ${email.trim()}` : null,
      phone.trim() ? `Teléfono: ${phone.trim()}` : null,
    ];

    const text = [
      header.filter(Boolean).join("\n"),
      message.trim(),
      contact.filter(Boolean).join("\n"),
    ]
      .filter(Boolean)
      .join("\n\n");

    const href = whatsappLink(whatsappNumber, text);

    if (!href) {
      toast.error(
        "El contacto por WhatsApp no está disponible en este momento.",
      );
      return;
    }

    window.open(href, "_blank", "noopener,noreferrer");
    toast.success("Abrimos WhatsApp con tu mensaje. Solo tienes que enviarlo.");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <h2 className="text-2xl font-black tracking-tight text-gray-950 sm:text-3xl">
        Envíanos un mensaje
      </h2>

      <p className="mb-8 mt-2 text-gray-500">
        Completa el formulario y se abrirá WhatsApp con tu consulta lista para
        enviar.
      </p>

      <div className="space-y-5">
        <Input
          aria-label="Nombre completo"
          placeholder="Nombre completo *"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={120}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            type="email"
            aria-label="Correo electrónico"
            placeholder="Correo electrónico"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            maxLength={150}
          />

          <Input
            type="tel"
            aria-label="Teléfono"
            placeholder="Teléfono"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            maxLength={30}
          />
        </div>

        <Input
          aria-label="Empresa"
          placeholder="Empresa (opcional)"
          autoComplete="organization"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          maxLength={120}
        />

        <Select
          value={projectType}
          onValueChange={(value) => setProjectType(value ?? "")}
        >
          <SelectTrigger className="w-full" aria-label="Tipo de proyecto">
            <SelectValue placeholder="Tipo de proyecto">
              {projectType ? PROJECT_TYPES[projectType] : "Tipo de proyecto"}
            </SelectValue>
          </SelectTrigger>

          <SelectContent>
            {Object.entries(PROJECT_TYPES).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Textarea
          aria-label="Mensaje"
          placeholder="Cuéntanos qué necesitas... *"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="min-h-40"
          maxLength={1500}
        />

        <button
          type="submit"
          disabled={!whatsappNumber}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] text-sm font-semibold text-white transition hover:bg-[#1ebe5b] disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          <WhatsAppIcon className="h-5 w-5" />
          Enviar por WhatsApp
        </button>

        {!whatsappNumber && (
          <p className="text-center text-xs text-gray-500">
            El contacto por WhatsApp no está configurado todavía.
          </p>
        )}
      </div>
    </form>
  );
}
