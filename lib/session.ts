/**
 * Sessão do painel admin: um cookie com validade e assinatura HMAC.
 * Sem a senha do servidor não dá para fabricar um cookie válido.
 * Usa Web Crypto para funcionar tanto nas rotas quanto no middleware (Edge).
 */
export const SESSION_COOKIE = "admin_session";
export const SESSION_SECONDS = 60 * 60 * 24;

const encoder = new TextEncoder();

async function hmac(message: string): Promise<string | null> {
  const secret = process.env.ADMIN_PASSWORD;
  if (!secret) return null;
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return Array.from(new Uint8Array(signature), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Compara sem revelar, pelo tempo de resposta, onde está a diferença. */
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function isCorrectPassword(password: unknown): Promise<boolean> {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || typeof password !== "string") return false;
  const [a, b] = await Promise.all([hmac(`senha:${password}`), hmac(`senha:${expected}`)]);
  return a !== null && b !== null && safeEqual(a, b);
}

export async function createSession(): Promise<string | null> {
  const expires = String(Date.now() + SESSION_SECONDS * 1000);
  const signature = await hmac(`sessao:${expires}`);
  return signature && `${expires}.${signature}`;
}

export async function isValidSession(value: string | undefined): Promise<boolean> {
  const [expires, signature] = value?.split(".") ?? [];
  if (!expires || !signature || !(Number(expires) > Date.now())) return false;
  const expected = await hmac(`sessao:${expires}`);
  return expected !== null && safeEqual(signature, expected);
}
