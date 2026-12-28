import "server-only";
import { createHash, createHmac, randomBytes, scrypt as _scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { appSecret } from "./env";

const scrypt = promisify(_scrypt) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;
export const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");
export const token = (bytes = 32) => randomBytes(bytes).toString("base64url");
export const sign = (v: string) => createHmac("sha256", appSecret()).update(v).digest("base64url");
/** IP addresses are never stored. Only this salted, truncated hash is. */
export const ipHash = (ip: string) => createHmac("sha256", appSecret()).update(`ip:${ip}`).digest("hex").slice(0, 24);

export async function hashPassword(pw: string) { const salt = randomBytes(16); return `${salt.toString("hex")}:${(await scrypt(pw, salt, 64)).toString("hex")}`; }
export async function verifyPassword(pw: string, stored: string) { const [s, h] = stored.split(":"); return timingSafeEqual(await scrypt(pw, Buffer.from(s, "hex"), 64), Buffer.from(h, "hex")); }
