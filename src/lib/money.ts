// Currency formatting. Amounts are stored as whole rupees (integers).

const inr = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

export function money(value: number): string {
  return "₹" + inr.format(Math.round(Math.abs(value)));
}

export function signed(value: number): string {
  return (value < 0 ? "−" : "") + money(value);
}

// Compact form for tight spots: ₹1.2L, ₹85k, ₹950
export function compactMoney(value: number): string {
  const v = Math.round(Math.abs(value));
  const sign = value < 0 ? "−" : "";
  if (v >= 10000000) return sign + "₹" + (v / 10000000).toFixed(v % 10000000 === 0 ? 0 : 1) + "Cr";
  if (v >= 100000) return sign + "₹" + (v / 100000).toFixed(v % 100000 === 0 ? 0 : 1) + "L";
  if (v >= 1000) return sign + "₹" + (v / 1000).toFixed(v % 1000 === 0 ? 0 : 1) + "k";
  return sign + "₹" + v;
}
