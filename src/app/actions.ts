"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { setSession, clearSession } from "@/lib/session";

function str(v: FormDataEntryValue | null): string {
  return (typeof v === "string" ? v : "").trim();
}

function safeNext(v: string): string {
  // only allow internal app paths
  return v.startsWith("/app") ? v : "/app";
}

export async function signup(formData: FormData) {
  const name = str(formData.get("name"));
  const email = str(formData.get("email")).toLowerCase();
  const password = str(formData.get("password"));
  const confirm = str(formData.get("confirm"));
  const next = safeNext(str(formData.get("next")));

  if (!name || !email || !password) redirect("/signup?error=missing");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) redirect("/signup?error=email");
  if (password.length < 6) redirect("/signup?error=weak");
  if (password !== confirm) redirect("/signup?error=mismatch");

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) redirect("/signup?error=exists");

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash: await hashPassword(password),
      currency: "INR",
    },
  });

  await setSession({ uid: user.id, name: user.name, email: user.email, currency: user.currency });
  redirect(next);
}

export async function login(formData: FormData) {
  const email = str(formData.get("email")).toLowerCase();
  const password = str(formData.get("password"));
  const next = safeNext(str(formData.get("next")));

  if (!email || !password) redirect("/login?error=missing");

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    redirect("/login?error=invalid");
  }

  await setSession({ uid: user.id, name: user.name, email: user.email, currency: user.currency });
  redirect(next);
}

export async function logout() {
  clearSession();
  redirect("/");
}
