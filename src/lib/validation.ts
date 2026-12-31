import { z } from "zod";
import { products } from "@/config/company";
export const processTopic = "Pyrolysis gas — process enquiry";
export const tyreTopic = "Sell old tyres";
export const options = [
  "General partnership",
  tyreTopic,
  ...(products.some((p) => p.id === "gas") ? [processTopic] : []),
  ...products.filter((p) => p.commercial).map((p) => p.name),
];
export function isQuote(topic: string) {
  return products.some((p) => p.commercial && p.name === topic);
}
export const units = ["kg", "tonnes", "litres", "units"];
const line = z
  .string()
  .trim()
  .min(2)
  .max(150)
  .regex(/^[^\r\n]+$/);
export const schema = z
  .object({
    name: line,
    company: z.union([line, z.literal("")]),
    email: z.email().max(254),
    phone: z
      .string()
      .regex(/^\+?[\d ()-]{7,24}$/)
      .refine(
        (s) => s.replace(/\D/g, "").length >= 7,
        "Enter a valid phone number",
      ),
    message: z.string().trim().min(5).max(3000),
    consent: z.boolean().refine(Boolean, "Consent is required"),
    website: z.literal(""),
  })
  .and(
    z
      .object({
        product: z.enum(options),
        quantity: z.string().max(14),
        location: z.string().max(150),
        unit: z.string().max(12),
      })
      .transform((data, ctx) => {
        if (!isQuote(data.product))
          return { ...data, quantity: "", unit: "", location: "" };
        const shipping = z
          .object({
            quantity: z
              .string()
              .regex(
                /^\d{1,10}(\.\d{1,3})?$/,
                "Enter a positive quantity with up to three decimal places",
              )
              .refine((v) => Number(v) > 0, "Enter a positive quantity"),
            unit: z.enum(units),
            location: line,
          })
          .safeParse(data);
        if (!shipping.success) {
          for (const issue of shipping.error.issues)
            ctx.addIssue({
              code: "custom",
              path: issue.path,
              message: issue.message,
            });
          return z.NEVER;
        }
        return { ...data, ...shipping.data };
      }),
  )
  .superRefine((data, ctx) => {
    if (!data.company && data.product !== tyreTopic)
      ctx.addIssue({ code: "custom", path: ["company"], message: "Enter your company name" });
  });
export type Input = z.infer<typeof schema>;
export const statuses = ["New", "Pending", "Completed"];
export type RecordRow = Input & {
  _id: string;
  status: string;
  created: string;
};
