"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser, setSession } from "@/lib/session";
import { isValidCurrency } from "@/lib/currencies";
import type { ActionResult } from "@/lib/types";

function str(v: FormDataEntryValue | null): string {
  return (typeof v === "string" ? v : "").trim();
}
function intAmount(v: FormDataEntryValue | null): number {
  const n = Math.round(Number(str(v)));
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

/* ---------------- Currency ---------------- */

export async function setCurrency(code: string): Promise<ActionResult> {
  const session = await requireUser();
  if (!isValidCurrency(code)) return { ok: false, error: "Unknown currency." };
  await prisma.user.update({ where: { id: session.uid }, data: { currency: code } });
  // re-issue the session cookie so formatting updates immediately
  await setSession({ uid: session.uid, name: session.name, email: session.email, currency: code });
  revalidatePath("/app");
  return { ok: true };
}

/* ---------------- Monthly budget ---------------- */

export async function setBudget(month: string, amount: number): Promise<ActionResult> {
  const session = await requireUser();
  if (!/^\d{4}-\d{2}$/.test(month)) return { ok: false, error: "Bad month." };
  const amt = Math.max(0, Math.round(Number(amount) || 0));
  const existing = await prisma.envelope.findFirst({
    where: { userId: session.uid, month, group: "budget" },
  });
  if (existing) {
    await prisma.envelope.updateMany({ where: { id: existing.id, userId: session.uid }, data: { amount: amt } });
  } else {
    await prisma.envelope.create({ data: { userId: session.uid, group: "budget", name: "Monthly budget", amount: amt, month } });
  }
  revalidatePath("/app");
  return { ok: true };
}

/* ---------------- Envelopes (budget planner) ---------------- */

export async function saveEnvelope(formData: FormData): Promise<ActionResult> {
  const session = await requireUser();
  const id = str(formData.get("id"));
  const group = str(formData.get("group"));
  const name = str(formData.get("name")) || "Untitled";
  const amount = intAmount(formData.get("amount"));
  const month = str(formData.get("month"));

  if (!["fixed", "goals", "flex"].includes(group)) return { ok: false, error: "Bad group." };
  if (!month) return { ok: false, error: "Missing month." };

  if (id) {
    await prisma.envelope.updateMany({
      where: { id, userId: session.uid },
      data: { name, amount },
    });
  } else {
    await prisma.envelope.create({
      data: { userId: session.uid, group, name, amount, month },
    });
  }
  revalidatePath("/app");
  return { ok: true };
}

export async function deleteEnvelope(formData: FormData): Promise<ActionResult> {
  const session = await requireUser();
  const id = str(formData.get("id"));
  if (!id) return { ok: false, error: "Missing id." };
  await prisma.envelope.deleteMany({ where: { id, userId: session.uid } });
  revalidatePath("/app");
  return { ok: true };
}

/* ---------------- Net worth ---------------- */

export async function saveNetWorthItem(formData: FormData): Promise<ActionResult> {
  const session = await requireUser();
  const id = str(formData.get("id"));
  const kind = str(formData.get("kind"));
  const name = str(formData.get("name")) || "Untitled";
  const amount = intAmount(formData.get("amount"));

  if (!["asset", "debt"].includes(kind)) return { ok: false, error: "Bad kind." };

  if (id) {
    await prisma.netWorthItem.updateMany({
      where: { id, userId: session.uid },
      data: { name, amount },
    });
  } else {
    await prisma.netWorthItem.create({
      data: { userId: session.uid, kind, name, amount },
    });
  }
  revalidatePath("/app");
  return { ok: true };
}

export async function deleteNetWorthItem(formData: FormData): Promise<ActionResult> {
  const session = await requireUser();
  const id = str(formData.get("id"));
  if (!id) return { ok: false, error: "Missing id." };
  await prisma.netWorthItem.deleteMany({ where: { id, userId: session.uid } });
  revalidatePath("/app");
  return { ok: true };
}
