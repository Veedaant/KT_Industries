import nodemailer from "nodemailer";
import { company } from "@/config/company";
import type { Input } from "./validation";
export async function notify(data: Input) {
  const {
    SMTP_HOST: host,
    SMTP_PORT,
    SMTP_USER: user,
    SMTP_PASS: pass,
    SMTP_FROM: from,
  } = process.env;
  const to = process.env.ENQUIRY_TO?.trim() || company.email;
  if (!host || !from || !to) throw Error("Missing notification settings");
  const port = Number(SMTP_PORT || 587);
  const transport = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    requireTLS: port !== 465,
    auth: user ? { user, pass } : undefined,
    connectionTimeout: 5000,
    socketTimeout: 10000,
  });
  await transport.sendMail({
    from,
    to,
    replyTo: data.email,
    subject: "KT Industries enquiry — " + data.product,
    text: Object.entries(data)
      .map(([k, v]) => k + ": " + v)
      .join("\n"),
  });
}
