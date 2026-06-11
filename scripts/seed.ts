import { config } from "dotenv";
import { eq } from "drizzle-orm";
import { getDb } from "../src/db";
import { claimStatuses, policySnippets, users } from "../src/db/schema";
import { MOCK_CLAIMS, PILOT_USER, SAMPLE_POLICY_SNIPPETS } from "../src/lib/demo-data";

config({ path: ".env.local" });

async function main() {
  const db = getDb();
  if (!db) {
    throw new Error("DATABASE_URL is required to seed Neon.");
  }

  await db
    .insert(users)
    .values(PILOT_USER)
    .onConflictDoUpdate({
      target: users.email,
      set: {
        name: PILOT_USER.name,
        role: PILOT_USER.role,
        department: PILOT_USER.department,
        approverName: PILOT_USER.approverName,
      },
    });

  for (const snippet of SAMPLE_POLICY_SNIPPETS) {
    await db
      .insert(policySnippets)
      .values(snippet)
      .onConflictDoNothing();
  }

  for (const claim of MOCK_CLAIMS) {
    await db
      .insert(claimStatuses)
      .values({
        ...claim,
        userId: PILOT_USER.id,
      })
      .onConflictDoUpdate({
        target: claimStatuses.claimId,
        set: {
          status: claim.status,
          currentApprover: claim.currentApprover,
          lastActionDate: claim.lastActionDate,
          pendingAction: claim.pendingAction,
        },
      });
  }

  const seededUser = await db.select().from(users).where(eq(users.email, PILOT_USER.email)).limit(1);
  console.log(`Seed complete for ${seededUser[0]?.email ?? PILOT_USER.email}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
