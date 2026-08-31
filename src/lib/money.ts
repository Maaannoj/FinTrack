// Currency-aware formatting. Amounts are stored as whole units (integers).
// Use makeMoney(currency) on the server; useMoney() (see currency-context) on the client.

export type MoneyFns = {
  money: (v: number) => string;
  signed: (v: number) => string;
  compact: (v: number) => string;
  code: string;
  symbol: string;
};

function symbolFor(currency: string): string {
  try {
    const parts = new Intl.NumberFormat(localeFor(currency), {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
      maximumFractionDigits: 0,
    }).formatToParts(0);
    const p = parts.find((x) => x.type === "currency");
    return p ? p.value : currency;
  } catch {
    return currency;
  }
}

function localeFor(currency: string): string | undefined {
  if (currency === "INR") return "en-IN";
  return undefined; // let the runtime pick a sensible default grouping
}

function fmt(currency: string, opts: Intl.NumberFormatOptions): Intl.NumberFormat {
  try {
    return new Intl.NumberFormat(localeFor(currency), {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
      ...opts,
    });
  } catch {
    // invalid currency code -> fall back to a plain number with the code
    return new Intl.NumberFormat(undefined, { maximumFractionDigits: 0, ...opts });
  }
}

export function makeMoney(currency = "INR"): MoneyFns {
  const plain = fmt(currency, { maximumFractionDigits: 0 });
  const comp = fmt(currency, { notation: "compact", maximumFractionDigits: 1 });
  const money = (v: number) => plain.format(Math.round(Math.abs(v)));
  const signed = (v: number) => (v < 0 ? "-" : "") + money(v);
  const compact = (v: number) => (v < 0 ? "-" : "") + comp.format(Math.round(Math.abs(v)));
  return { money, signed, compact, code: currency, symbol: symbolFor(currency) };
}

// Convenience default (INR) for any non-user-scoped spot.
const inr = makeMoney("INR");
export const money = inr.money;
export const signed = inr.signed;
export const compactMoney = inr.compact;
