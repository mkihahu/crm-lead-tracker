import { pbkdf2Sync, randomBytes, timingSafeEqual } from "node:crypto";

const iterations = 100_000;
const keyLength = 32;
const digest = "sha256";

export function hashPassword(password: string, salt = randomBytes(16).toString("hex")) {
  return {
    salt,
    hash: pbkdf2Sync(password, salt, iterations, keyLength, digest).toString("hex"),
  };
}

export function verifyPassword(password: string, salt: string, expectedHash: string) {
  const actualHash = hashPassword(password, salt).hash;
  const actual = Buffer.from(actualHash, "hex");
  const expected = Buffer.from(expectedHash, "hex");

  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
