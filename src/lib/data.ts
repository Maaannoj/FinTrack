import { prisma } from "./db";
import { monthRange } from "./dates";

export async function getMonthTransactions(userId: string, key: string) {
  const { start, end } = monthRange(key);
  return prisma.transaction.findMany({
    where: { userId, date: { gte: start, lt: end } },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });
}

export async function getRangeTransactions(userId: string, start: Date, end: Date) {
  return prisma.transaction.findMany({
    where: { userId, date: { gte: start, lt: end } },
    orderBy: [{ date: "asc" }],
  });
}

export async function getRecentTransactions(userId: string, take = 8) {
  return prisma.transaction.findMany({
    where: { userId },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    take,
  });
}

export async function getEnvelopes(userId: string, month: string) {
  return prisma.envelope.findMany({
    where: { userId, month },
    orderBy: { name: "asc" },
  });
}

export async function getBudget(userId: string, month: string): Promise<number> {
  const e = await prisma.envelope.findFirst({ where: { userId, month, group: "budget" } });
  return e?.amount ?? 0;
}

export async function getNetWorth(userId: string) {
  return prisma.netWorthItem.findMany({
    where: { userId },
    orderBy: { name: "asc" },
  });
}

export async function getAllTransactions(userId: string) {
  return prisma.transaction.findMany({
    where: { userId },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });
}
