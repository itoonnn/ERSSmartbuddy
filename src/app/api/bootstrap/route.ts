import { NextResponse } from "next/server";
import { getActivePrototypeUser } from "@/lib/prototype-auth";
import { listAuditEvents, listClaims, listRecentDrafts, listUsers, hasDatabaseUrl } from "@/lib/prototype-store";

export async function GET() {
  const user = await getActivePrototypeUser();
  const [users, claims, drafts, audit] = await Promise.all([
    listUsers(),
    listClaims(),
    listRecentDrafts(25, user.id),
    listAuditEvents(50),
  ]);

  return NextResponse.json({
    user,
    users,
    claims,
    drafts,
    audit,
    databaseConnected: hasDatabaseUrl(),
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    geminiModel: process.env.GEMINI_MODEL ?? "gemini-3.5-flash",
  });
}
