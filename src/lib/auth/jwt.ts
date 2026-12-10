// Edge-safe JWT helpers (used by middleware and server code). No Node-only imports.
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "osa_admin";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

export interface SessionClaims {
  sub: string; // admin user id
  r: string; // role
  v: number; // token version (revocation)
}

function secretKey(): Uint8Array {
  const s = process.env.ADMIN_SESSION_SECRET;
  if (!s || s.length < 32) {
    throw new Error("ADMIN_SESSION_SECRET is missing or shorter than 32 characters.");
  }
  return new TextEncoder().encode(s);
}

export async function signSession(claims: SessionClaims): Promise<string> {
  return new SignJWT({ r: claims.r, v: claims.v })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(claims.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .setIssuer("omsai-admin")
    .sign(secretKey());
}

export async function verifySessionToken(token: string | undefined | null): Promise<SessionClaims | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { issuer: "omsai-admin", algorithms: ["HS256"] });
    if (typeof payload.sub !== "string" || typeof payload.r !== "string") return null;
    return { sub: payload.sub, r: payload.r, v: Number(payload.v ?? 0) };
  } catch {
    return null;
  }
}
