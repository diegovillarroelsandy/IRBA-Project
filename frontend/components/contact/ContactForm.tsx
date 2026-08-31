"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [projectType, setProjectType] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit() {
    if (!name.trim()) {
      toast.error("Ingrese su nombre.");
      return;
    }

    if (!email.trim()) {
      toast.error("Ingrese su correo.");
      return;
    }

    if (!message.trim()) {
      toast.error("Ingrese un mensaje.");
      return;
    }

    toast.success(
      "¡Gracias por contactarnos! Muy pronto nos comunicaremos contigo.",
    );

    setName("");
    setEmail("");
    setPhone("");
    setCompany("");
    setProjectType("");
    setMessage("");
  }

  return (
    <div className="bg-white rounded-3xl shadow-xl p-8">
      <h2 className="text-3xl font-bold mb-2">Envíanos un mensaje</h2>

      <p className="text-slate-500 mb-8">
        Completa el formulario y nos pondremos en contacto contigo lo antes
        posible.
      </p>

      <div className="space-y-5">
        <Input
          placeholder="Nombre completo"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <Input
          type="email"
          placeholder="Correo electrónico"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <Input
          placeholder="Teléfono"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />

        <Input
          placeholder="Empresa (Opcional)"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
        />

        <Select value={projectType} onValueChange={setProjectType}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Tipo de proyecto" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="oficina">Oficina</SelectItem>

            <SelectItem value="empresa">Empresa</SelectItem>

            <SelectItem value="hogar">Hogar</SelectItem>

            <SelectItem value="otro">Otro</SelectItem>
          </SelectContent>
        </Select>

        <Textarea
          placeholder="Cuéntanos qué necesitas..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="min-h-40"
        />

        <Button onClick={handleSubmit} className="w-full h-12">
          Enviar consulta
        </Button>
      </div>
    </div>
  );
}
