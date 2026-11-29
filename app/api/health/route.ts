import { sql } from "drizzle-orm";
import { db } from "@/db";
import { connection } from "next/server";

export async function GET() {
  await connection();
  try {
    await db.execute(sql`select 1`);
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Database health check failed:", error);
    return Response.json({ ok: false }, { status: 500 });
  }
}
