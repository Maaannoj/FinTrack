import bcrypt from "bcryptjs";

// Node-only password helpers (bcryptjs). Never import this into edge middleware.

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}
