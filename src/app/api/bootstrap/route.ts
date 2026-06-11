import { NextResponse } from "next/server";
import { listAuditEvents, listClaims, listRecentDrafts, getPilotUser, hasDatabaseUrl } from "@/lib/prototype-store";

export async function GET() {
  const [user, claims, drafts, audit] = await Promise.all([
    getPilotUser(),
    listClaims(),
    listRecentDrafts(5),
    listAuditEvents(20),
  ]);

  return NextResponse.json({
    user,
    claims,
    drafts,
    audit,
    databaseConnected: hasDatabaseUrl(),
  });
}
