import { randomBytes, randomInt, scrypt, timingSafeEqual } from "node:crypto";

const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((ok, fail) => scrypt(password.normalize(), salt, 32, { N: 16384, r: 8, p: 5 }, (e, key) => (e ? fail(e) : ok(key))));

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `${salt.toString("base64")}.${(await derive(password, salt)).toString("base64")}`;
}

/** With no stored hash (unknown username) it does the same work, so response time does not reveal which usernames exist. */
export async function checkPassword(password: string, stored: string | undefined) {
  const [salt, key] = (stored ?? `${"A".repeat(22)}==.${"A".repeat(43)}=`).split(".").map((p) => Buffer.from(p, "base64"));
  return timingSafeEqual(await derive(password, salt), key) && !!stored;
}

/** A one-time password an admin can read out: no look-alike characters. */
export function temporaryPassword() {
  const abc = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 12 }, () => abc[randomInt(abc.length)]).join("");
}
