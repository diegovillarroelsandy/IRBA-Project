import { z } from "zod";

export const stockMovementSchema = z.object({
  quantity: z
    .number({
      error: "Debe ingresar una cantidad.",
    })
    .positive("La cantidad debe ser mayor a 0."),

  reason: z.string().trim().min(3, "Debe ingresar un motivo.").max(200),
});
