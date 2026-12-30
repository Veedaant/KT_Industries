import { guard, login } from "@/lib/auth";
import { cookies } from "next/headers";
export async function POST(req: Request) {
  const error = guard(req, "login");
  if (error) return error;
  const data = await req.json().catch(() => null);
  return new Response(null, {
    status:
      typeof data?.password === "string" && (await login(data.password))
        ? 204
        : 401,
  });
}
export async function DELETE() {
  (await cookies()).delete("session");
  return new Response(null, { status: 204 });
}
