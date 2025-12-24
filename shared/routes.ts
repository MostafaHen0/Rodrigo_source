import { z } from "zod";
import { insertUserSchema, insertCarSchema, insertAppointmentSchema } from "./schema";

export const api = {
  cars: {
    list: {
      method: "GET" as const,
      path: "/api/cars",
      responses: {
        200: z.array(insertCarSchema.extend({ id: z.number() })),
      },
    },
  },
  appointments: {
    create: {
      method: "POST" as const,
      path: "/api/appointments",
      input: insertAppointmentSchema,
      responses: {
        201: z.object({ id: z.number(), status: z.string() }),
        400: z.object({ message: z.string() }),
      },
    },
  },
};
