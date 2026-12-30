import { ObjectId } from "mongodb";
import { after } from "next/server";
import { schema, statuses } from "@/lib/validation";
import { authorized, guard } from "@/lib/auth";
import { records } from "@/lib/database";
import { notify } from "@/lib/email";
const fail = (status = 503) => new Response(null, { status });
export async function POST(req: Request) {
  const error = guard(req, "enquiry");
  if (error) return error;
  const result = schema.safeParse(await req.json().catch(() => null));
  if (!result.success) return fail(400);
  try {
    const saved = await records().insertOne(
      { ...result.data, created: new Date(), status: "New" },
      { writeConcern: { w: "majority" } },
    );
    if (!saved.acknowledged) return fail();
    after(async () => {
      try {
        await notify(result.data);
      } catch {
        console.error(
          "Notification failed for enquiry",
          saved.insertedId.toString(),
        );
      }
    });
    return Response.json({ accepted: true }, { status: 201 });
  } catch {
    return fail();
  }
}
export async function GET() {
  if (!(await authorized())) return fail(401);
  try {
    return Response.json(
      await records().find().sort({ created: -1 }).toArray(),
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return fail();
  }
}
export async function PATCH(req: Request) {
  if (!(await authorized())) return fail(401);
  if (req.headers.get("content-type") !== "application/json") return fail(400);
  const data = await req.json().catch(() => null);
  if (
    typeof data?.id !== "string" ||
    !ObjectId.isValid(data.id) ||
    !statuses.includes(data.status)
  )
    return fail(400);
  try {
    const result = await records().updateOne(
      { _id: new ObjectId(data.id) },
      { $set: { status: data.status } },
    );
    return new Response(null, { status: result.matchedCount ? 204 : 404 });
  } catch {
    return fail();
  }
}
