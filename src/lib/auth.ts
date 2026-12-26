import crypto from "crypto";
import { cookies, headers } from "next/headers";

const COOKIE_NAME = "hrc_admin_session";
const MAX_AGE_SECONDS = 60 * 60 * 12; // 12 hours

async function isHttpsRequest(): Promise<boolean> {
  if (process.env.COOKIE_SECURE === "true") return true;
  const h = await headers();
  const proto = h.get("x-forwarded-proto") || "";
  return proto.split(",")[0].trim().toLowerCase() === "https";
}

export interface SessionPayload {
  userId: number;
  username: string;
  name: string;
  exp: number;
}

function getSecret(): string {
  return process.env.SESSION_SECRET || "heaven-rustic-coffee-fallback-secret";
}

function sign(data: string): string {
  return crypto.createHmac("sha256", getSecret()).update(data).digest("base64url");
}

export function createSessionToken(user: { id: number; username: string; name: string }): string {
  const payload: SessionPayload = {
    userId: user.id,
    username: user.username,
    name: user.name,
    exp: Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = sign(encoded);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, signature] = parts;
  const expected = sign(encoded);

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionPayload;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function setSessionCookie(user: { id: number; username: string; name: string }): Promise<void> {
  const token = createSessionToken(user);
  const secure = await isHttpsRequest();
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const secure = await isHttpsRequest();
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 0,
  });
}
