import { z } from "zod";
import { products } from "@/config/company";
export const options = [
  "General partnership",
  ...products.filter((p) => p.commercial).map((p) => p.name),
];
export const units = ["kg", "tonnes", "litres", "units"];
const line = z
  .string()
  .trim()
  .min(2)
  .max(150)
  .regex(/^[^\r\n]+$/);
export const schema = z.object({
  name: line,
  company: line,
  email: z.email().max(254),
  phone: z
    .string()
    .regex(/^\+?[\d ()-]{7,24}$/)
    .refine(
      (s) => s.replace(/\D/g, "").length >= 7,
      "Enter a valid phone number",
    ),
  product: z.enum(options),
  quantity: z
    .string()
    .regex(/^\d{1,10}(\.\d{1,3})?$/, "Enter a positive quantity")
    .refine((s) => Number(s) > 0),
  unit: z.enum(units),
  location: line,
  message: z.string().trim().min(5).max(3000),
  consent: z.boolean().refine(Boolean, "Consent is required"),
  website: z.literal(""),
});
export type Input = z.infer<typeof schema>;
export const statuses = ["New", "Pending", "Completed"];
export type RecordRow = Input & {
  _id: string;
  status: string;
  created: string;
};
