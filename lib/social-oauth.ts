import { createCipheriv, randomBytes } from "node:crypto";

export type SocialPlatform = "x" | "reddit";
export const ADMIN_EMAIL = "mantukumar84140926@gmail.com";

export function requireEnv(name: string) {
  const value = process.env[name];
  if (!value) throw new Error("Missing server environment variable: " + name);
  return value;
}

export async function verifyAdmin(accessToken: string) {
  const response = await fetch(requireEnv("NEXT_PUBLIC_SUPABASE_URL") + "/auth/v1/user", {
    headers: {
      apikey: requireEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
      Authorization: "Bearer " + accessToken,
    },
    cache: "no-store",
  });
  if (!response.ok) return false;
  const user = await response.json();
  return (user.email || "").toLowerCase() === ADMIN_EMAIL;
}

export function encryptToken(value: string) {
  const key = Buffer.from(requireEnv("SOCIAL_TOKEN_ENCRYPTION_KEY"), "hex");
  if (key.length !== 32) throw new Error("SOCIAL_TOKEN_ENCRYPTION_KEY must be 64 hex characters.");
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  return [iv.toString("hex"), cipher.getAuthTag().toString("hex"), encrypted.toString("hex")].join(".");
}

export async function saveSocialConnection(input: {
  platform: SocialPlatform;
  accountId: string;
  accountName: string;
  accessToken: string;
  adminAccessToken: string;
  refreshToken?: string;
  expiresIn?: number;
  scopes: string[];
}) {
  const base = requireEnv("NEXT_PUBLIC_SUPABASE_URL");
  const anonKey = requireEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  const response = await fetch(base + "/rest/v1/utilora_social_connections?on_conflict=platform", {
    method: "POST",
    headers: {
      apikey: anonKey,
      Authorization: "Bearer " + input.adminAccessToken,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify({
      platform: input.platform,
      account_id: input.accountId,
      account_name: input.accountName,
      encrypted_access_token: encryptToken(input.accessToken),
      encrypted_refresh_token: input.refreshToken ? encryptToken(input.refreshToken) : null,
      token_expires_at: input.expiresIn ? new Date(Date.now() + input.expiresIn * 1000).toISOString() : null,
      scopes: input.scopes,
      updated_at: new Date().toISOString(),
    }),
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Could not securely save the social connection.");
}
