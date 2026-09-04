"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { parseDayToUTC } from "@/lib/dates";
import type { ActionResult } from "@/lib/types";

function str(v: FormDataEntryValue | null): string {
  return (typeof v === "string" ? v : "").trim();
}
function intAmount(v: FormDataEntryValue | null): number {
  const n = Math.round(Number(str(v)));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function revalidateAll() {
  revalidatePath("/app");
  revalidatePath("/app/transactions");
  revalidatePath("/app/calendar");
  revalidatePath("/app/stats");
}

export async function addTransaction(formData: FormData): Promise<ActionResult> {
  const session = await requireUser();

  const type = str(formData.get("type")) === "income" ? "income" : "expense";
  const amount = intAmount(formData.get("amount"));
  let category = str(formData.get("category"));
  const custom = str(formData.get("customCategory"));
  const note = str(formData.get("note"));
  const dateStr = str(formData.get("date"));

  if (category === "Other" && custom) category = custom;
  if (!category) category = "Other";
  if (amount <= 0) return { ok: false, error: "Enter an amount greater than zero." };
  if (!dateStr) return { ok: false, error: "Pick a date." };

  await prisma.transaction.create({
    data: {
      userId: session.uid,
      type,
      amount,
      category,
      note: note || null,
      date: parseDayToUTC(dateStr),
    },
  });

  revalidateAll();
  return { ok: true };
}

export async function updateTransaction(formData: FormData): Promise<ActionResult> {
  const session = await requireUser();
  const id = str(formData.get("id"));
  const type = str(formData.get("type")) === "income" ? "income" : "expense";
  const amount = intAmount(formData.get("amount"));
  let category = str(formData.get("category"));
  const custom = str(formData.get("customCategory"));
  const note = str(formData.get("note"));
  const dateStr = str(formData.get("date"));

  if (category === "Other" && custom) category = custom;
  if (!category) category = "Other";
  if (!id) return { ok: false, error: "Missing transaction." };
  if (amount <= 0) return { ok: false, error: "Enter an amount greater than zero." };

  // scoped update - only touches rows owned by this user
  await prisma.transaction.updateMany({
    where: { id, userId: session.uid },
    data: {
      type,
      amount,
      category,
      note: note || null,
      ...(dateStr ? { date: parseDayToUTC(dateStr) } : {}),
    },
  });

  revalidateAll();
  return { ok: true };
}

export async function addTransactionsBulk(
  items: { date: string; category: string; amount: number; type: string }[],
): Promise<ActionResult & { count?: number }> {
  const session = await requireUser();
  const data = items
    .filter((it) => it.amount > 0 && /^\d{4}-\d{2}-\d{2}$/.test(it.date))
    .map((it) => ({
      userId: session.uid,
      type: it.type === "income" ? "income" : "expense",
      amount: Math.round(Math.abs(it.amount)),
      category: (it.category || "Other").slice(0, 60),
      note: null,
      date: parseDayToUTC(it.date),
    }));
  if (data.length === 0) return { ok: false, error: "No valid rows to import." };
  await prisma.transaction.createMany({ data });
  revalidateAll();
  return { ok: true, count: data.length };
}

export async function deleteTransactionsBulk(ids: string[]): Promise<ActionResult & { count?: number }> {
  const session = await requireUser();
  const clean = (ids || []).filter((x) => typeof x === "string" && x.length > 0).slice(0, 5000);
  if (clean.length === 0) return { ok: false, error: "Nothing selected." };
  const res = await prisma.transaction.deleteMany({ where: { id: { in: clean }, userId: session.uid } });
  revalidateAll();
  return { ok: true, count: res.count };
}

export async function deleteTransaction(formData: FormData): Promise<ActionResult> {
  const session = await requireUser();
  const id = str(formData.get("id"));
  if (!id) return { ok: false, error: "Missing transaction." };

  await prisma.transaction.deleteMany({ where: { id, userId: session.uid } });

  revalidateAll();
  return { ok: true };
}
