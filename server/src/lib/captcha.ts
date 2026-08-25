import crypto from "node:crypto";

const SECRET = process.env.SESSION_SECRET || "dev-only-secret-change-me";
const EXPIRY_MS = 5 * 60 * 1000; // 5 minutes

function sign(payload: string): string {
  return crypto.createHmac("sha256", SECRET).update(payload).digest("hex");
}

export interface CaptchaChallenge {
  question: string;
  token: string;
}

// Generates a simple arithmetic question. The answer is never sent to the
// client in plain form — it's baked into an HMAC-signed token so the client
// can't forge a correct answer without the server secret.
export function generateCaptcha(): CaptchaChallenge {
  const a = Math.floor(Math.random() * 10) + 1;
  const b = Math.floor(Math.random() * 10) + 1;
  const answer = a + b;
  const expiresAt = Date.now() + EXPIRY_MS;
  const payload = `${answer}:${expiresAt}`;
  const signature = sign(payload);
  const token = Buffer.from(`${payload}:${signature}`).toString("base64");
  return { question: `${a} + ${b} = ?`, token };
}

export function verifyCaptcha(token: string, userAnswer: number): boolean {
  try {
    const decoded = Buffer.from(token, "base64").toString("utf-8");
    const [answerStr, expiresAtStr, signature] = decoded.split(":");
    const payload = `${answerStr}:${expiresAtStr}`;
    if (sign(payload) !== signature) return false;
    if (Date.now() > Number(expiresAtStr)) return false;
    return Number(answerStr) === Number(userAnswer);
  } catch {
    return false;
  }
}
