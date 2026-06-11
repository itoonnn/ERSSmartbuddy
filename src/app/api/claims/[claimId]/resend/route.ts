import { NextResponse } from "next/server";
import { getClaimStatus } from "@/lib/prototype-store";

export async function POST(_request: Request, context: { params: Promise<{ claimId: string }> }) {
  const params = await context.params;
  const claim = await getClaimStatus(params.claimId);

  if (!claim) {
    return NextResponse.json({ error: "Claim not found in seeded prototype data" }, { status: 404 });
  }

  return NextResponse.json({
    ok: true,
    mock: true,
    message: `Mock resend confirmed for ${claim.claimId}. No real approver notification was sent.`,
    claim,
  });
}
