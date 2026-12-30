import { cookies } from "next/headers";
import { jwtVerify, SignJWT } from "jose";
import { timingSafeEqual, createHash } from "node:crypto";
const secret = () => new TextEncoder().encode(process.env.SESSION_SECRET);
export async function authorized() {
  try {
    const key = secret(),
      token = (await cookies()).get("session")?.value;
    if (key.length < 32 || !token || !process.env.ADMIN_PASSWORD) return false;
    return (
      (await jwtVerify(token, key, { algorithms: ["HS256"] })).payload.sub ===
      "admin"
    );
  } catch {
    return false;
  }
}
export async function login(password: string) {
  const expected = process.env.ADMIN_PASSWORD,
    key = secret();
  const digest = (s: string) => createHash("sha256").update(s).digest();
  if (
    !expected ||
    expected.length < 16 ||
    key.length < 32 ||
    !timingSafeEqual(digest(password), digest(expected))
  )
    return false;
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject("admin")
    .setExpirationTime("4h")
    .sign(key);
  (await cookies()).set("session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 14400,
  });
  return true;
}
const limits = new Map<string, number[]>();
export function guard(req: Request, scope: string) {
  if (
    req.headers.get("content-type") !== "application/json" ||
    Number(req.headers.get("content-length")) > 24000
  )
    return new Response(null, { status: 400 });
  const now = Date.now(),
    id =
      scope +
      (process.env.TRUST_PROXY === "true"
        ? req.headers.get("x-real-ip")
        : "shared");
  for (const [key, list] of limits)
    if (list.at(-1)! < now - 600000) limits.delete(key);
  const recent = (limits.get(id) || []).filter((n) => now - n < 600000);
  if (recent.length >= 8) return new Response(null, { status: 429 });
  limits.set(id, [...recent, now]);
}
