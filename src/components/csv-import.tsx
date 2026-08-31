"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { parseTransactionsCsv, type ParsedRow } from "@/lib/csv";
import { addTransactionsBulk } from "@/app/app/transactions/actions";
import { useMoney } from "@/components/currency-context";
import { dayLabel } from "@/lib/dates";

const SAMPLE = `Date,Category,Amount,Type
2026-08-01,Groceries,1200,Expense
2026-08-01,Salary,50000,Income
2026-08-03,Transport,240,Expense
2026-08-05,Eating out,860,Expense`;

export function CsvImport() {
  const router = useRouter();
  const { money } = useMoney();
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<ParsedRow[] | null>(null);
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setMsg(null);
    const reader = new FileReader();
    reader.onload = () => {
      const { rows } = parseTransactionsCsv(String(reader.result || ""));
      setRows(rows);
    };
    reader.readAsText(file);
  }

  const valid = rows?.filter((r) => r.valid) ?? [];
  const invalid = rows?.filter((r) => !r.valid) ?? [];

  function doImport() {
    if (valid.length === 0) return;
    start(async () => {
      const res = await addTransactionsBulk(
        valid.map((r) => ({ date: r.date, category: r.category, amount: r.amount, type: r.type })),
      );
      if (res.ok) {
        setMsg(`Imported ${res.count} transactions.`);
        setRows(null);
        if (fileRef.current) fileRef.current.value = "";
        router.refresh();
      } else {
        setMsg(res.error || "Import failed.");
      }
    });
  }

  const sampleHref = "data:text/csv;charset=utf-8," + encodeURIComponent(SAMPLE);

  return (
    <div className="rounded-xs border border-rule bg-card p-4">
      <button onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between text-left">
        <span className="display text-[15px] font-bold">Import from CSV</span>
        <span className="text-ink-faint transition-transform" style={{ transform: open ? "rotate(45deg)" : "none" }}>
          +
        </span>
      </button>

      {open && (
        <div className="mt-3">
          <p className="text-[13px] text-ink-soft">
            Columns: <b>Date, Category, Amount, Type</b> (Type = Expense or Income). Dates like
            2026-08-01 or 01/08/2026 both work.{" "}
            <a href={sampleHref} download="fintrack-sample.csv" className="font-medium text-green underline-offset-2 hover:underline">
              Download a sample
            </a>
          </p>

          <input ref={fileRef} type="file" accept=".csv,text/csv" onChange={onFile} className="mt-3 block w-full text-[13px] file:mr-3 file:rounded-xs file:border-0 file:bg-ground file:px-3 file:py-1.5 file:text-[13px] file:font-semibold file:text-paper" />

          {rows && (
            <div className="mt-4">
              <div className="mb-2 flex flex-wrap gap-3 text-[13px]">
                <span className="text-green">{valid.length} ready</span>
                {invalid.length > 0 && <span className="text-red">{invalid.length} skipped (bad date/amount)</span>}
              </div>
              <div className="max-h-56 overflow-auto rounded-xs border border-rule-soft">
                <table className="w-full text-[12.5px]">
                  <thead className="sticky top-0 bg-card text-ink-soft">
                    <tr className="border-b border-rule-soft">
                      <th className="p-2 text-left font-medium">Date</th>
                      <th className="p-2 text-left font-medium">Category</th>
                      <th className="p-2 text-right font-medium">Amount</th>
                      <th className="p-2 text-left font-medium">Type</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.slice(0, 200).map((r, i) => (
                      <tr key={i} className={"border-b border-rule-soft " + (r.valid ? "" : "text-red")}>
                        <td className="p-2">{r.valid ? dayLabel(new Date(r.date)) : r.date}</td>
                        <td className="p-2">{r.category}</td>
                        <td className="p-2 text-right tnum">{r.valid ? money(r.amount) : r.raw.length > 0 ? "-" : ""}</td>
                        <td className="p-2">{r.error ? r.error : r.type}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button
                onClick={doImport}
                disabled={pending || valid.length === 0}
                className="mt-3 rounded-xs bg-ground px-5 py-2 text-[14px] font-semibold text-paper hover:bg-ground/90 disabled:opacity-60"
              >
                {pending ? "Importing..." : `Import ${valid.length} transactions`}
              </button>
            </div>
          )}

          {msg && <p className="mt-3 text-[13.5px] font-medium text-green">{msg}</p>}
        </div>
      )}
    </div>
  );
}
