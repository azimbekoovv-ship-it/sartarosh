import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE_NAME = "sartarosh_session";

export interface AdminSessionPayload {
  userId: number;
  email: string;
  name: string;
}

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET?.trim() ||
    "sartarosh-dev-jwt-secret-change-in-production-2026";
  return new TextEncoder().encode(secret);
}

export async function createAdminToken(
  payload: AdminSessionPayload
): Promise<string> {
  return new SignJWT({
    userId: payload.userId,
    email: payload.email,
    name: payload.name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function verifyAdminToken(
  token: string
): Promise<AdminSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (
      typeof payload.userId !== "number" ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string"
    ) {
      return null;
    }
    return {
      userId: payload.userId,
      email: payload.email,
      name: payload.name,
    };
  } catch {
    return null;
  }
}
