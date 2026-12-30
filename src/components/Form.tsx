"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { schema, Input, options, units } from "@/lib/validation";
import { useState } from "react";
import Link from "next/link";
const fields = {
  name: "Full Name",
  company: "Company Name",
  email: "Business Email",
  phone: "Phone Number",
  product: "Product of Interest",
  quantity: "Required Quantity",
  unit: "Quantity Unit",
  location: "Delivery Location",
  message: "Message",
};
export default function Form({ product = options[0] }: { product?: string }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Input>({
    resolver: zodResolver(schema),
    defaultValues: { product, website: "" },
  });
  const [result, set] = useState("");
  return (
    <form
      noValidate
      onSubmit={handleSubmit(async (data) => {
        set("");
        try {
          const r = await fetch("/api/enquiries", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          });
          if (r.status === 201 && (await r.json()).accepted) {
            reset();
            set("Thank you. Your enquiry has been received.");
          } else
            set(
              r.status === 429
                ? "Too many attempts. Please try again later."
                : "Unable to accept your enquiry. Please try again later.",
            );
        } catch {
          set("Connection error. Please retry.");
        }
      })}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        {Object.entries(fields).map(([key, name]) => {
          const k = key as keyof typeof fields,
            props = {
              ...register(k),
              "aria-invalid": !!errors[k],
              "aria-describedby": k + "-error",
            };
          return (
            <label key={k} className={k === "message" ? "sm:col-span-2" : ""}>
              {name}
              {k === "message" ? (
                <textarea rows={4} {...props} />
              ) : k === "product" || k === "unit" ? (
                <select {...props}>
                  {(k === "unit" ? units : options).map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              ) : (
                <input
                  type={
                    k === "email" ? "email" : k === "phone" ? "tel" : "text"
                  }
                  {...props}
                />
              )}
              <span role="alert" id={k + "-error"}>
                {errors[k]?.message}
              </span>
            </label>
          );
        })}
      </div>
      <input type="hidden" {...register("website")} />
      <label className="block my-6">
        <input type="checkbox" {...register("consent")} /> I consent to
        processing my details under the{" "}
        <Link className="underline" href="/privacy">
          Privacy Policy
        </Link>
        .<span role="alert">{errors.consent?.message}</span>
      </label>
      <button className="btn" disabled={isSubmitting}>
        {isSubmitting ? "Submitting…" : "Submit Enquiry"}
      </button>
      <p role="status">{result}</p>
    </form>
  );
}
