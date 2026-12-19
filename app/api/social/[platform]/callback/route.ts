import { NextRequest, NextResponse } from "next/server";
import { requireEnv, saveSocialConnection, type SocialPlatform } from "@/lib/social-oauth";

export const runtime = "nodejs";

export async function GET(request: NextRequest, context: { params: Promise<{ platform: string }> }) {
  const { platform } = await context.params;
  if (platform !== "x" && platform !== "reddit") return NextResponse.json({ error: "Unsupported platform." }, { status: 404 });
  const origin = requireEnv("SOCIAL_OAUTH_REDIRECT_BASE").replace(/\/$/, "");
  const redirect = (result: string) => NextResponse.redirect(origin + "/admin/promotion?social_" + result);
  const code = request.nextUrl.searchParams.get("code");
  const returnedState = request.nextUrl.searchParams.get("state");
  const savedState = request.cookies.get("utilora_social_state_" + platform)?.value;
  const verifier = request.cookies.get("utilora_social_verifier_" + platform)?.value;
  const adminAccessToken = request.cookies.get("utilora_admin_access_" + platform)?.value;
  if (!code || !returnedState || !savedState || returnedState !== savedState || !verifier || !adminAccessToken) return redirect("error=state");
  try {
    if (!(await (await import("@/lib/social-oauth")).verifyAdmin(adminAccessToken))) return redirect("error=admin");
    const redirectUri = origin + "/api/social/" + platform + "/callback";
    let tokenResponse: Response;
    let scopes: string[];
    if (platform === "x") {
      const body = new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
        code_verifier: verifier,
        client_id: requireEnv("X_CLIENT_ID"),
      });
      const headers: Record<string, string> = { "Content-Type": "application/x-www-form-urlencoded" };
      if (process.env.X_CLIENT_SECRET) {
        headers.Authorization = "Basic " + Buffer.from(requireEnv("X_CLIENT_ID") + ":" + process.env.X_CLIENT_SECRET).toString("base64");
      }
      tokenResponse = await fetch("https://api.x.com/2/oauth2/token", { method: "POST", headers, body, cache: "no-store" });
      scopes = ["tweet.read", "tweet.write", "users.read", "offline.access"];
    } else {
      const body = new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: redirectUri });
      tokenResponse = await fetch("https://www.reddit.com/api/v1/access_token", {
        method: "POST",
        headers: {
          Authorization: "Basic " + Buffer.from(requireEnv("REDDIT_CLIENT_ID") + ":" + requireEnv("REDDIT_CLIENT_SECRET")).toString("base64"),
          "Content-Type": "application/x-www-form-urlencoded",
          "User-Agent": "web:utilora-social-publisher:v1.0 (by u/utilora)",
        },
        body,
        cache: "no-store",
      });
      scopes = ["identity", "submit"];
    }
    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok || !tokenData.access_token) throw new Error("Platform token exchange failed.");
    const profileResponse = platform === "x"
      ? await fetch("https://api.x.com/2/users/me", { headers: { Authorization: "Bearer " + tokenData.access_token }, cache: "no-store" })
      : await fetch("https://oauth.reddit.com/api/v1/me", { headers: { Authorization: "Bearer " + tokenData.access_token, "User-Agent": "web:utilora-social-publisher:v1.0 (by u/utilora)" }, cache: "no-store" });
    const profile = await profileResponse.json();
    if (!profileResponse.ok) throw new Error("Could not verify the connected account.");
    const account = platform === "x" ? profile.data : profile;
    await saveSocialConnection({
      platform: platform as SocialPlatform,
      accountId: String(account.id),
      accountName: String(account.username || account.name || account.id),
      accessToken: tokenData.access_token,
      adminAccessToken,
      refreshToken: tokenData.refresh_token,
      expiresIn: tokenData.expires_in,
      scopes,
    });
    const response = redirect("connected=" + platform);
    response.cookies.delete("utilora_social_state_" + platform);
    response.cookies.delete("utilora_social_verifier_" + platform);
    response.cookies.delete("utilora_admin_access_" + platform);
    return response;
  } catch {
    return redirect("error=connection");
  }
}
