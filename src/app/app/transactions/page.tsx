import { requireUser } from "@/lib/session";
import { getAllTransactions } from "@/lib/data";
import { ymd } from "@/lib/dates";
import { TransactionForm } from "@/components/transaction-form";
import { TransactionList } from "@/components/transaction-list";
import { CsvImport } from "@/components/csv-import";
import type { TxnView } from "@/lib/types";

export default async function TransactionsPage() {
  const session = await requireUser();
  const rows = await getAllTransactions(session.uid);
  const today = ymd(new Date());

  const txns: TxnView[] = rows.map((t) => ({
    id: t.id,
    type: t.type === "income" ? "income" : "expense",
    amount: t.amount,
    category: t.category,
    note: t.note,
    dateISO: ymd(t.date),
  }));

  return (
    <div>
      <header className="mb-6">
        <h1 className="display text-[26px] font-extrabold tracking-tight">Record</h1>
        <p className="mt-1 text-[14.5px] text-ink-soft">Log what you spend and earn. {txns.length} recorded so far.</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[360px_1fr] lg:items-start">
        <div className="space-y-4 lg:sticky lg:top-24">
          <div className="rounded-xl border border-rule bg-card/70 p-5 backdrop-blur-sm">
            <h2 className="display mb-4 text-[16px] font-bold">Add a transaction</h2>
            <TransactionForm defaultDate={today} />
          </div>
          <CsvImport />
        </div>

        <div className="rounded-xl border border-rule bg-card/70 p-5 backdrop-blur-sm">
          <h2 className="display mb-1 text-[16px] font-bold">History</h2>
          {txns.length === 0 ? (
            <p className="py-10 text-center text-[14px] text-ink-faint">
              Nothing recorded yet. Add your first transaction on the left, or import a CSV - it will show up here and across your dashboard, calendar and stats.
            </p>
          ) : (
            <TransactionList txns={txns} />
          )}
        </div>
      </div>
    </div>
  );
}
