import { MongoClient } from "mongodb";
import type { Input } from "./validation";
let client: MongoClient | undefined;
export function records() {
  if (!process.env.MONGODB_URI) throw Error("Missing database");
  client ??= new MongoClient(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
  });
  return client
    .db()
    .collection<Input & { created: Date; status: string }>("enquiries");
}
