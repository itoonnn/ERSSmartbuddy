import { cookies } from "next/headers";
import { getPilotUser, getUserById } from "./prototype-store";

export const AUTH_COOKIE = "ersbuddy_user_id";

export async function getActivePrototypeUser() {
  const cookieStore = await cookies();
  const userId = cookieStore.get(AUTH_COOKIE)?.value;
  if (userId) {
    const user = await getUserById(userId);
    if (user) return user;
  }
  return getPilotUser();
}
