import { NextResponse } from "next/server";
import { getClaimStatus } from "@/lib/prototype-store";

export async function GET(_request: Request, context: { params: Promise<{ claimId: string }> }) {
  const params = await context.params;
  const claim = await getClaimStatus(params.claimId);

  if (!claim) {
    return NextResponse.json({ error: "Claim not found in seeded prototype data" }, { status: 404 });
  }

  return NextResponse.json({ claim });
}
