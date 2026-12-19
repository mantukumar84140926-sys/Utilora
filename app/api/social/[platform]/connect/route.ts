import { NextRequest, NextResponse } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { requireEnv, verifyAdmin, type SocialPlatform } from "@/lib/social-oauth";

export const runtime = "nodejs";

export async function POST(request: NextRequest, context: { params: Promise<{ platform: string }> }) {
  const { platform } = await context.params;
  if (platform !== "x" && platform !== "reddit") return NextResponse.json({ error: "Unsupported platform." }, { status: 404 });
  const auth = request.headers.get("authorization") || "";
  const accessToken = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!accessToken || !(await verifyAdmin(accessToken))) return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });

  try {
    const state = randomBytes(32).toString("base64url");
    const verifier = randomBytes(32).toString("base64url");
    const challenge = createHash("sha256").update(verifier).digest("base64url");
    const redirectUri = requireEnv("SOCIAL_OAUTH_REDIRECT_BASE").replace(/\/$/, "") + "/api/social/" + platform + "/callback";
    let url: URL;
    if (platform === "x") {
      url = new URL("https://x.com/i/oauth2/authorize");
      url.search = new URLSearchParams({
        response_type: "code",
        client_id: requireEnv("X_CLIENT_ID"),
        redirect_uri: redirectUri,
        scope: "tweet.read tweet.write users.read offline.access",
        state,
        code_challenge: challenge,
        code_challenge_method: "S256",
      }).toString();
    } else {
      url = new URL("https://www.reddit.com/api/v1/authorize");
      url.search = new URLSearchParams({
        client_id: requireEnv("REDDIT_CLIENT_ID"),
        response_type: "code",
        state,
        redirect_uri: redirectUri,
        duration: "permanent",
        scope: "identity submit",
      }).toString();
    }
    const response = NextResponse.json({ authorizationUrl: url.toString() });
    const cookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/", maxAge: 600 };
    response.cookies.set("utilora_social_state_" + platform, state, cookieOptions);
    response.cookies.set("utilora_social_verifier_" + platform, verifier, cookieOptions);
    response.cookies.set("utilora_admin_access_" + platform, accessToken, cookieOptions);
    return response;
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not start connection." }, { status: 500 });
  }
}
