"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { CURRENCIES } from "@/lib/currencies";
import { setCurrency } from "@/app/app/actions";

export function CurrencyMenu({ current }: { current: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  function onChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const code = e.target.value;
    start(async () => {
      await setCurrency(code);
      router.refresh();
    });
  }

  return (
    <label className="relative inline-flex items-center" title="Currency">
      <select
        value={current}
        onChange={onChange}
        disabled={pending}
        aria-label="Currency"
        className="h-8 cursor-pointer rounded-xs border border-rule bg-card px-2 pr-6 text-[13px] font-medium text-ink-soft hover:border-ink-soft hover:text-ink focus:outline-none disabled:opacity-60"
      >
        {CURRENCIES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.code} - {c.name}
          </option>
        ))}
      </select>
    </label>
  );
}
