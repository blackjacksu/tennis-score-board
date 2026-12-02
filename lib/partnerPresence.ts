import "server-only";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "taa_partner_session";
function sign(id: string) {
  return createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY!).update("partner:" + id).digest("hex");
}
export async function partnerSession(create = false) {
  const jar = await cookies();
  const [id, sig] = (jar.get(cookieName)?.value ?? "").split(".");
  if (/^[0-9a-f-]{36}$/.test(id) && /^[0-9a-f]{64}$/.test(sig) &&
      timingSafeEqual(Buffer.from(sig), Buffer.from(sign(id)))) return id;
  if (!create) return null;
  const next = randomUUID();
  jar.set(cookieName, next + "." + sign(next), {httpOnly:true, sameSite:"lax", secure:process.env.NODE_ENV === "production", path:"/", maxAge:30*86400});
  return next;
}
