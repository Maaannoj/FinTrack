// Live exchange rates from a free, no-key API. Cached for a day.
export type Rates = { rates: Record<string, number>; updated: string };

export async function getRates(base = "USD"): Promise<Rates | null> {
  try {
    const res = await fetch(`https://open.er-api.com/v6/latest/${base}`, {
      next: { revalidate: 86400 },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      result?: string;
      rates?: Record<string, number>;
      time_last_update_utc?: string;
    };
    if (data.result !== "success" || !data.rates) return null;
    return { rates: data.rates, updated: data.time_last_update_utc || "" };
  } catch {
    return null;
  }
}
