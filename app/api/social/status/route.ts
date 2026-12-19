import { NextRequest, NextResponse } from "next/server";
import { requireEnv, verifyAdmin } from "@/lib/social-oauth";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const auth = request.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token || !(await verifyAdmin(token))) return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  const base = requireEnv("NEXT_PUBLIC_SUPABASE_URL");
  const key = requireEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  const response = await fetch(base + "/rest/v1/utilora_social_connections?select=platform,account_name,connected_at&order=platform.asc", {
    headers: { apikey: key, Authorization: "Bearer " + token },
    cache: "no-store",
  });
  if (!response.ok) return NextResponse.json({ error: "Could not load connection status." }, { status: 500 });
  return NextResponse.json({ connections: await response.json() });
}
