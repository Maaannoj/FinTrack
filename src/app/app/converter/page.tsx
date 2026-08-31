import { requireUser } from "@/lib/session";
import { getRates } from "@/lib/fx";
import { Converter } from "@/components/converter";

export default async function ConverterPage() {
  const session = await requireUser();
  const data = await getRates("USD");

  return (
    <div className="mx-auto max-w-2xl">
      <header className="mb-6">
        <h1 className="display text-[26px] font-extrabold tracking-tight">Currency converter</h1>
        <p className="mt-1 text-[14.5px] text-ink-soft">Quick conversions at today&apos;s rates.</p>
      </header>

      {data ? (
        <Converter rates={data.rates} updated={data.updated} defaultFrom={session.currency} />
      ) : (
        <div className="rounded-xl border border-rule bg-card p-8 text-center text-[14px] text-ink-soft">
          Live rates are unavailable right now. Please try again in a little while.
        </div>
      )}
    </div>
  );
}
