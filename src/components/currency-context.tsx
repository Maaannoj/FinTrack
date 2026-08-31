"use client";

import { createContext, useContext, useMemo } from "react";
import { makeMoney, type MoneyFns } from "@/lib/money";

const CurrencyCtx = createContext<string>("INR");

export function CurrencyProvider({
  currency,
  children,
}: {
  currency: string;
  children: React.ReactNode;
}) {
  return <CurrencyCtx.Provider value={currency}>{children}</CurrencyCtx.Provider>;
}

export function useCurrency(): string {
  return useContext(CurrencyCtx);
}

export function useMoney(): MoneyFns {
  const currency = useContext(CurrencyCtx);
  return useMemo(() => makeMoney(currency), [currency]);
}
