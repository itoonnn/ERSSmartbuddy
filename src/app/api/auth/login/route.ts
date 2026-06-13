import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE } from "@/lib/prototype-auth";
import { getPilotUser, getUserByEmail, getUserById } from "@/lib/prototype-store";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const userId = typeof body.userId === "string" ? body.userId : "";

  const user =
    (userId ? await getUserById(userId) : null) ??
    (email ? await getUserByEmail(email) : null) ??
    (email === "pilot.employee@example.com" || !email ? await getPilotUser() : null);

  if (!user) {
    return NextResponse.json({ error: "Seeded prototype user not found" }, { status: 404 });
  }

  const response = NextResponse.json({ user });
  response.cookies.set(AUTH_COOKIE, user.id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return response;
}
