import { z } from "zod";
export const customerSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(100),
  email: z.email("Enter a valid email").max(254),
  phone: z
    .string()
    .trim()
    .regex(/^\+[1-9]\d{7,14}$/, "Use a country code, e.g. +66812345678"),
  specialRequests: z.string().trim().max(1000).optional(),
});
export const bookingSchema = customerSchema
  .extend({
    experienceId: z.string().min(1).max(100),
    availabilityId: z.uuid(),
    guests: z.number().int().min(1).max(12),
    requestKey: z.uuid(),
    accessToken: z.string().regex(/^[a-f0-9]{64}$/),
  })
  .strict();
export type CustomerInput = z.infer<typeof customerSchema>;
export type BookingInput = z.infer<typeof bookingSchema>;
