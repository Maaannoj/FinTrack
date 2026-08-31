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

  // scoped update — only touches rows owned by this user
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

export async function deleteTransaction(formData: FormData): Promise<ActionResult> {
  const session = await requireUser();
  const id = str(formData.get("id"));
  if (!id) return { ok: false, error: "Missing transaction." };

  await prisma.transaction.deleteMany({ where: { id, userId: session.uid } });

  revalidateAll();
  return { ok: true };
}
