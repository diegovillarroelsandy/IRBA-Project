import { z } from "zod";

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "El nombre debe tener al menos 3 caracteres.")
    .max(100, "El nombre no puede superar los 100 caracteres."),

  description: z
    .string()
    .trim()
    .max(500, "La descripción no puede superar los 500 caracteres."),

  price: z
    .number({
      error: "Debe ingresar un precio.",
    })
    .positive("El precio debe ser mayor a 0."),

  categoryId: z
    .number({
      error: "Debe seleccionar una categoría.",
    })
    .positive("Debe seleccionar una categoría."),

  stock: z
    .number({
      error: "Debe ingresar el stock inicial.",
    })
    .int("El stock debe ser un número entero.")
    .positive("El stock debe ser mayor a 0."),
});
