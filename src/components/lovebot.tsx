"use client";

import { useEffect, useState } from "react";

// A cute, independent floating mascot that greets the user with love on login.
const LINES = [
  "I love you \u{1F49A}",
  "You + your budget = \u{1F49B}",
  "Proud of you for showing up today \u{1FAF6}",
  "I love you to the moon and back \u{1F319}",
  "Treat yourself a little, you deserve it ✨",
  "Every rupee you track, I love you more \u{1F49A}",
  "You're doing amazing \u{1F4AB}",
];

export function LoveBot({ name }: { name: string }) {
  const [bubble, setBubble] = useState(true);
  const [msg, setMsg] = useState(`Hi ${name}, I love you \u{1F49A}`);
  const [i, setI] = useState(0);
  const [hidden, setHidden] = useState(false);
  const [wink, setWink] = useState(false);

  // auto-hide the opening bubble after a bit
  useEffect(() => {
    const t = setTimeout(() => setBubble(false), 6500);
    return () => clearTimeout(t);
  }, []);

  function poke() {
    const next = (i + 1) % LINES.length;
    setI(next);
    setMsg(LINES[next]);
    setBubble(true);
    setWink(true);
    setTimeout(() => setWink(false), 320);
  }

  if (hidden) return null;

  return (
    <div className="pointer-events-none fixed bottom-24 right-4 z-50 flex flex-col items-end gap-2 md:bottom-6 md:right-6">
      {bubble && (
        <div className="ft-pop pointer-events-auto relative max-w-[220px] rounded-2xl rounded-br-sm border border-rule bg-card px-4 py-2.5 text-[13.5px] font-medium text-ink shadow-xl">
          {msg}
          <button
            onClick={() => setBubble(false)}
            aria-label="Dismiss"
            className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full border border-rule bg-paper text-[11px] text-ink-faint hover:text-ink"
          >
            &times;
          </button>
        </div>
      )}

      <button
        onClick={poke}
        aria-label="A little message"
        className="lovebot-bob pointer-events-auto flex h-14 w-14 items-center justify-center rounded-full border border-green/30 shadow-xl transition-transform hover:scale-105 active:scale-95"
        style={{ background: "radial-gradient(circle at 35% 30%, rgb(var(--green)), rgb(var(--accent-2)))" }}
      >
        <svg width="34" height="34" viewBox="0 0 40 40" fill="none">
          {/* face */}
          <circle cx="20" cy="20" r="16" fill="rgba(255,255,255,0.14)" />
          {/* eyes */}
          {wink ? (
            <path d="M12 18 h5 M23 18 h5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
          ) : (
            <>
              <circle cx="14.5" cy="18" r="2.2" fill="#fff" />
              <circle cx="25.5" cy="18" r="2.2" fill="#fff" />
            </>
          )}
          {/* smile */}
          <path d="M14 25 q6 5 12 0" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          {/* little heart */}
          <path d="M30 9.5c-.9-1-2.4-1-3.2 0-.5.6-.5 1.5 0 2.3l3.2 3.4 3.2-3.4c.5-.8.5-1.7 0-2.3-.8-1-2.3-1-3.2 0z" fill="#fff" className="lovebot-heart" />
        </svg>
      </button>

      <button
        onClick={() => setHidden(true)}
        className="pointer-events-auto text-[10.5px] text-ink-faint hover:text-ink"
      >
        hide
      </button>

      <style>{`
        @keyframes lovebot-bob { 0%,100%{ transform: translateY(0) } 50%{ transform: translateY(-6px) } }
        @keyframes lovebot-beat { 0%,100%{ transform: scale(1) } 50%{ transform: scale(1.18) } }
        .lovebot-bob { animation: lovebot-bob 3s ease-in-out infinite; }
        .lovebot-heart { transform-origin: 30px 12px; animation: lovebot-beat 1.1s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce){ .lovebot-bob,.lovebot-heart{ animation: none !important; } }
      `}</style>
    </div>
  );
}
