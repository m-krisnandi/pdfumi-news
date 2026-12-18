import crypto from "crypto";

const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export function getAdminSecret(): string {
  const secret = process.env.ADMIN_PASSWORD;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("ADMIN_PASSWORD must be configured in environment");
    }
    return "pdfumi-admin-dev-key-2026";
  }
  return secret;
}

export function generateAdminSessionToken(): string {
  const secret = getAdminSecret();
  const timestamp = Date.now().toString();
  const nonce = crypto.randomBytes(16).toString("hex");
  const payload = `${timestamp}.${nonce}`;
  const hmac = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  return `${payload}.${hmac}`;
}

export function verifyAdminSessionToken(token: string | undefined | null): boolean {
  if (!token || typeof token !== "string") return false;
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return false;
    const [timestampStr, nonce, receivedHmac] = parts;
    const timestamp = parseInt(timestampStr, 10);
    if (isNaN(timestamp)) return false;

    // Check expiration (7 days)
    const now = Date.now();
    if (now - timestamp > SESSION_TTL_SECONDS * 1000 || timestamp > now + 60000) {
      return false;
    }

    const secret = getAdminSecret();
    const payload = `${timestampStr}.${nonce}`;
    const expectedHmac = crypto.createHmac("sha256", secret).update(payload).digest("hex");

    const recBuf = Buffer.from(receivedHmac, "hex");
    const expBuf = Buffer.from(expectedHmac, "hex");
    if (recBuf.length !== expBuf.length) return false;

    return crypto.timingSafeEqual(recBuf, expBuf);
  } catch {
    return false;
  }
}

export function verifyAdminPassword(input: string | undefined | null): boolean {
  if (!input || typeof input !== "string") return false;
  try {
    const expected = getAdminSecret();
    const inputBuf = Buffer.from(input, "utf-8");
    const expectedBuf = Buffer.from(expected, "utf-8");
    if (inputBuf.length !== expectedBuf.length) {
      crypto.timingSafeEqual(inputBuf, inputBuf);
      return false;
    }
    return crypto.timingSafeEqual(inputBuf, expectedBuf);
  } catch {
    return false;
  }
}
