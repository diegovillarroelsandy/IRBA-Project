import { z } from "zod";

export const userSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "El nombre debe tener al menos 3 caracteres.")
    .max(80),

  email: z.string().email("Correo electrónico inválido."),

  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres.")
    .regex(/[A-Z]/, "Debe contener una letra mayúscula.")
    .regex(/[a-z]/, "Debe contener una letra minúscula.")
    .regex(/[0-9]/, "Debe contener un número."),
});
