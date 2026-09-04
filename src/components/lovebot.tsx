"use client";

import { useEffect, useRef, useState } from "react";

const LINES = [
  "I love you \u{1F49A}",
  "You + your budget = \u{1F49B}",
  "Proud of you for showing up today \u{1FAF6}",
  "I love you to the moon and back \u{1F319}",
  "Treat yourself a little, you deserve it ✨",
  "Every rupee you track, I love you more \u{1F49A}",
  "Beep boop... you're doing amazing \u{1F4AB}",
];

const POS_KEY = "ft_bot_pos";
const VOICE_KEY = "ft_bot_voice";

function speakable(s: string): string {
  // strip emoji / non-speech chars
  return s.replace(/[^\p{L}\p{N}\s'.,!?]/gu, "").replace(/\s+/g, " ").trim();
}

export function LoveBot({ name }: { name: string }) {
  const [mounted, setMounted] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [bubble, setBubble] = useState(true);
  const [msg, setMsg] = useState(`Hi ${name}, I love you \u{1F49A}`);
  const [i, setI] = useState(0);
  const [wink, setWink] = useState(false);
  const [voice, setVoice] = useState(true);
  const dragState = useRef({ dragging: false, moved: false, sx: 0, sy: 0, ox: 0, oy: 0 });
  const greetedAloud = useRef(false);

  // init position + voice pref
  useEffect(() => {
    setMounted(true);
    let p: { x: number; y: number } | null = null;
    try {
      const raw = localStorage.getItem(POS_KEY);
      if (raw) p = JSON.parse(raw);
      const v = localStorage.getItem(VOICE_KEY);
      if (v === "off") setVoice(false);
    } catch {
      /* ignore */
    }
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (!p) p = { x: w - 84, y: h - 150 };
    p.x = Math.min(Math.max(8, p.x), w - 72);
    p.y = Math.min(Math.max(8, p.y), h - 84);
    setPos(p);
    const t = setTimeout(() => setBubble(false), 6500);
    return () => clearTimeout(t);
  }, []);

  function speak(text: string) {
    if (!voice) return;
    try {
      const synth = window.speechSynthesis;
      if (!synth) return;
      synth.cancel();
      const u = new SpeechSynthesisUtterance(speakable(text));
      u.rate = 1.02;
      u.pitch = 1.35;
      const vs = synth.getVoices();
      const pick =
        vs.find((v) => /en/i.test(v.lang) && /female|samantha|zira|google uk english female|aria/i.test(v.name)) ||
        vs.find((v) => /^en/i.test(v.lang)) ||
        vs[0];
      if (pick) u.voice = pick;
      synth.speak(u);
    } catch {
      /* ignore */
    }
  }

  // speak the greeting on the first user interaction anywhere (autoplay policy)
  useEffect(() => {
    if (!mounted) return;
    function onFirst() {
      if (greetedAloud.current) return;
      greetedAloud.current = true;
      speak(`Hi ${name}, I love you`);
      window.removeEventListener("pointerdown", onFirst);
    }
    window.addEventListener("pointerdown", onFirst, { once: false });
    return () => window.removeEventListener("pointerdown", onFirst);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, voice, name]);

  function poke() {
    const next = (i + 1) % LINES.length;
    setI(next);
    setMsg(LINES[next]);
    setBubble(true);
    setWink(true);
    setTimeout(() => setWink(false), 320);
    speak(LINES[next]);
  }

  function onPointerDown(e: React.PointerEvent) {
    const d = dragState.current;
    d.dragging = true;
    d.moved = false;
    d.sx = e.clientX;
    d.sy = e.clientY;
    d.ox = pos.x;
    d.oy = pos.y;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  }
  function onPointerMove(e: React.PointerEvent) {
    const d = dragState.current;
    if (!d.dragging) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (Math.abs(dx) + Math.abs(dy) > 5) d.moved = true;
    const w = window.innerWidth;
    const h = window.innerHeight;
    setPos({
      x: Math.min(Math.max(8, d.ox + dx), w - 72),
      y: Math.min(Math.max(8, d.oy + dy), h - 84),
    });
  }
  function onPointerUp() {
    const d = dragState.current;
    d.dragging = false;
    if (!d.moved) {
      poke();
    } else {
      try {
        localStorage.setItem(POS_KEY, JSON.stringify(pos));
      } catch {
        /* ignore */
      }
    }
  }

  function toggleVoice(e: React.MouseEvent) {
    e.stopPropagation();
    const nv = !voice;
    setVoice(nv);
    try {
      localStorage.setItem(VOICE_KEY, nv ? "on" : "off");
    } catch {
      /* ignore */
    }
    if (nv) speak("Voice on. I love you.");
    else window.speechSynthesis?.cancel();
  }

  if (!mounted) return null;

  const bubbleBelow = pos.y < 150;

  return (
    <div className="fixed z-50 select-none" style={{ left: pos.x, top: pos.y, touchAction: "none" }}>
      {bubble && (
        <div
          className="ft-pop absolute w-[210px] rounded-2xl border border-rule bg-card px-3.5 py-2.5 text-[13px] font-medium text-ink shadow-xl"
          style={bubbleBelow ? { top: 74, right: 0 } : { bottom: 74, right: 0 }}
        >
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

      <div className="relative">
        <button
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          aria-label="FinBot - drag me, or tap for a message"
          className="lovebot-bob block cursor-grab active:cursor-grabbing rounded-2xl"
          style={{ width: 60, height: 68, filter: "drop-shadow(0 8px 16px rgba(22,33,31,0.35))" }}
        >
          <Robot wink={wink} />
        </button>

        {/* voice toggle badge */}
        <button
          onClick={toggleVoice}
          aria-label={voice ? "Mute FinBot" : "Unmute FinBot"}
          title={voice ? "Mute" : "Unmute"}
          className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full border border-rule bg-paper text-ink-soft shadow hover:text-ink"
        >
          {voice ? (
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M16 8a5 5 0 0 1 0 8" />
            </svg>
          ) : (
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M17 9l4 6M21 9l-4 6" />
            </svg>
          )}
        </button>
      </div>

      <style>{`
        @keyframes lovebot-bob { 0%,100%{ transform: translateY(0) } 50%{ transform: translateY(-5px) } }
        @keyframes lovebot-beat { 0%,100%{ transform: scale(1) } 50%{ transform: scale(1.22) } }
        @keyframes lovebot-ant { 0%,100%{ opacity:.5 } 50%{ opacity:1 } }
        .lovebot-bob { animation: lovebot-bob 3s ease-in-out infinite; }
        .lovebot-heart { transform-origin: center; animation: lovebot-beat 1.1s ease-in-out infinite; }
        .lovebot-ant { animation: lovebot-ant 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce){ .lovebot-bob,.lovebot-heart,.lovebot-ant{ animation: none !important; } }
      `}</style>
    </div>
  );
}

function Robot({ wink }: { wink: boolean }) {
  return (
    <svg width="60" height="68" viewBox="0 0 60 68" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="botBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3E8E76" />
          <stop offset="1" stopColor="#2F5A78" />
        </linearGradient>
      </defs>

      {/* antenna */}
      <line x1="30" y1="4" x2="30" y2="12" stroke="#8DA0A9" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="30" cy="4" r="3.2" fill="#F4C64B" className="lovebot-ant" />

      {/* ears */}
      <rect x="4" y="26" width="4" height="12" rx="2" fill="#8DA0A9" />
      <rect x="52" y="26" width="4" height="12" rx="2" fill="#8DA0A9" />

      {/* head */}
      <rect x="8" y="12" width="44" height="30" rx="11" fill="url(#botBody)" stroke="#254B3F" strokeWidth="1.5" />
      {/* screen */}
      <rect x="13" y="17" width="34" height="20" rx="8" fill="#0E1513" />

      {/* eyes */}
      {wink ? (
        <>
          <path d="M20 27 h6" stroke="#7FE3C0" strokeWidth="3" strokeLinecap="round" />
          <path d="M34 27 h6" stroke="#7FE3C0" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="23" cy="26" r="3.2" fill="#7FE3C0" />
          <circle cx="37" cy="26" r="3.2" fill="#7FE3C0" />
        </>
      )}
      {/* smile */}
      <path d="M24 31 q6 4 12 0" stroke="#7FE3C0" strokeWidth="2" strokeLinecap="round" fill="none" />

      {/* body */}
      <rect x="15" y="44" width="30" height="20" rx="8" fill="url(#botBody)" stroke="#254B3F" strokeWidth="1.5" />
      {/* arms */}
      <rect x="6" y="46" width="8" height="4" rx="2" fill="#8DA0A9" />
      <rect x="46" y="46" width="8" height="4" rx="2" fill="#8DA0A9" />
      {/* chest heart */}
      <path
        d="M30 49c-1.3-1.4-3.4-1.4-4.6 0-.8.9-.8 2.2 0 3.2l4.6 4.7 4.6-4.7c.8-1 .8-2.3 0-3.2-1.2-1.4-3.3-1.4-4.6 0z"
        fill="#E0645A"
        className="lovebot-heart"
      />
    </svg>
  );
}
