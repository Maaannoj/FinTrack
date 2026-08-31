import Link from "next/link";
import { login } from "../actions";
import { AuthShell } from "@/components/auth-shell";

const ERRORS: Record<string, string> = {
  invalid: "That email and password don’t match.",
  missing: "Enter your email and password.",
};

export default function LoginPage({
  searchParams,
}: {
  searchParams: { error?: string; next?: string };
}) {
  const error = searchParams.error ? ERRORS[searchParams.error] : null;
  const next = searchParams.next && searchParams.next.startsWith("/app") ? searchParams.next : "/app";

  return (
    <AuthShell headline="Welcome back" sub="Sign in to pick up where you left off.">
      <form action={login} className="space-y-4">
        <input type="hidden" name="next" value={next} />

        {error && (
          <p className="rounded-xs border border-red/30 bg-red/5 px-3 py-2 text-[13.5px] text-red">
            {error}
          </p>
        )}

        <label className="block">
          <span className="text-[13px] text-ink-soft">Email</span>
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            className="mt-1 w-full rounded-xs border border-rule bg-white px-3 py-2.5 text-[15px] focus:border-ink focus:outline-none"
            placeholder="you@example.com"
          />
        </label>

        <label className="block">
          <span className="text-[13px] text-ink-soft">Password</span>
          <input
            type="password"
            name="password"
            required
            autoComplete="current-password"
            className="mt-1 w-full rounded-xs border border-rule bg-white px-3 py-2.5 text-[15px] focus:border-ink focus:outline-none"
            placeholder="••••••••"
          />
        </label>

        <button
          type="submit"
          className="w-full rounded-xs bg-ground py-2.5 font-semibold text-paper transition-colors hover:bg-ground-2"
        >
          Sign in
        </button>
      </form>

      <p className="mt-6 text-[14px] text-ink-soft">
        New here?{" "}
        <Link href="/signup" className="font-semibold text-green underline-offset-2 hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
