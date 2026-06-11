import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateEscalationSummary } from "@/lib/support-engine";
import { createSupportSession, getPilotUser } from "@/lib/prototype-store";

const supportSchema = z.object({
  issueCategory: z.string().min(1),
  stepsAttempted: z.array(z.string()),
  userDescription: z.string().default(""),
});

export async function POST(request: NextRequest) {
  const input = supportSchema.parse(await request.json());
  const user = await getPilotUser();
  const escalationSummary = generateEscalationSummary(input);
  const session = await createSupportSession({
    userId: user.id,
    ...input,
    escalationSummary,
  });

  return NextResponse.json({
    session,
    escalationSummary,
    ticketCreated: false,
    logsAttached: false,
    message: "No real IT ticket was created.",
  });
}
