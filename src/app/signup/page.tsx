import Link from "next/link";
import { signup } from "../actions";
import { AuthShell } from "@/components/auth-shell";

const ERRORS: Record<string, string> = {
  missing: "Please fill in all the fields.",
  email: "That doesn’t look like a valid email.",
  weak: "Use at least 6 characters for your password.",
  mismatch: "Those passwords don’t match.",
  exists: "An account with that email already exists.",
};

export default function SignupPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  const error = searchParams.error ? ERRORS[searchParams.error] : null;

  return (
    <AuthShell headline="Create your account" sub="It takes about thirty seconds. Your data stays yours.">
      <form action={signup} className="space-y-4">
        {error && (
          <p className="rounded-xs border border-red/30 bg-red/5 px-3 py-2 text-[13.5px] text-red">
            {error}
          </p>
        )}

        <label className="block">
          <span className="text-[13px] text-ink-soft">Name</span>
          <input
            type="text"
            name="name"
            required
            autoComplete="name"
            className="mt-1 w-full rounded-xs border border-rule bg-white px-3 py-2.5 text-[15px] focus:border-ink focus:outline-none"
            placeholder="Your name"
          />
        </label>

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

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="text-[13px] text-ink-soft">Password</span>
            <input
              type="password"
              name="password"
              required
              minLength={6}
              autoComplete="new-password"
              className="mt-1 w-full rounded-xs border border-rule bg-white px-3 py-2.5 text-[15px] focus:border-ink focus:outline-none"
              placeholder="6+ characters"
            />
          </label>
          <label className="block">
            <span className="text-[13px] text-ink-soft">Confirm</span>
            <input
              type="password"
              name="confirm"
              required
              minLength={6}
              autoComplete="new-password"
              className="mt-1 w-full rounded-xs border border-rule bg-white px-3 py-2.5 text-[15px] focus:border-ink focus:outline-none"
              placeholder="Repeat it"
            />
          </label>
        </div>

        <button
          type="submit"
          className="w-full rounded-xs bg-ground py-2.5 font-semibold text-paper transition-colors hover:bg-ground-2"
        >
          Create account
        </button>
      </form>

      <p className="mt-6 text-[14px] text-ink-soft">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-green underline-offset-2 hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
