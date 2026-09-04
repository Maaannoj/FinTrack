"use client";

import { useEffect, useRef, useState } from "react";

const LINES = [
  "I love you \u{1F49A}",
  "You + your budget = \u{1F49B}",
  "Proud of you for showing up today \u{1FAF6}",
  "I love you to the moon and back \u{1F319}",
  "Treat yourself a little, you deserve it ✨",
  "Every rupee you track, I love you more \u{1F49A}",
  "You're doing amazing \u{1F4AB}",
];

const POS_KEY = "ft_bot_pos";
const VOICE_KEY = "ft_bot_voice";
const HIDE_KEY = "ft_bot_hidden";
const W = 74;
const H = 84;

function speakable(s: string): string {
  return s.replace(/[^\p{L}\p{N}\s'.,!?]/gu, "").replace(/\s+/g, " ").trim();
}

// Rank available voices, preferring natural / online / recognised human voices.
function pickVoice(vs: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  const en = vs.filter((v) => /^en/i.test(v.lang));
  const pool = en.length ? en : vs;
  const rank = (v: SpeechSynthesisVoice) => {
    let s = 0;
    if (/natural|neural|online|premium|enhanced/i.test(v.name)) s += 6;
    if (/google/i.test(v.name)) s += 4;
    if (/siri|samantha|aria|jenny|libby|sonia|hazel|female|woman|karen|moira/i.test(v.name)) s += 2;
    if (v.localService === false) s += 2;
    if (/en-IN/i.test(v.lang)) s += 2;
    if (/en-GB|en-US/i.test(v.lang)) s += 1;
    return s;
  };
  return pool.slice().sort((a, b) => rank(b) - rank(a))[0];
}

export function LoveBot({ name }: { name: string }) {
  const [mounted, setMounted] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [bubble, setBubble] = useState(true);
  const [msg, setMsg] = useState(`Hi ${name}, I love you \u{1F49A}`);
  const [i, setI] = useState(0);
  const [wink, setWink] = useState(false);
  const [voice, setVoice] = useState(true);
  const drag = useRef({ dragging: false, moved: false, sx: 0, sy: 0, ox: 0, oy: 0 });
  const voices = useRef<SpeechSynthesisVoice[]>([]);
  const greeted = useRef(false);

  useEffect(() => {
    setMounted(true);
    let p: { x: number; y: number } | null = null;
    try {
      const raw = localStorage.getItem(POS_KEY);
      if (raw) p = JSON.parse(raw);
      if (localStorage.getItem(VOICE_KEY) === "off") setVoice(false);
      if (localStorage.getItem(HIDE_KEY) === "1") setHidden(true);
    } catch {
      /* ignore */
    }
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (!p) p = { x: w - W - 22, y: h - H - 90 };
    p.x = Math.min(Math.max(8, p.x), w - W - 4);
    p.y = Math.min(Math.max(8, p.y), h - H - 4);
    setPos(p);
    const t = setTimeout(() => setBubble(false), 6500);
    return () => clearTimeout(t);
  }, []);

  // keep voice list fresh (loads async in most browsers)
  useEffect(() => {
    const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
    if (!synth) return;
    const load = () => (voices.current = synth.getVoices());
    load();
    synth.addEventListener?.("voiceschanged", load);
    return () => synth.removeEventListener?.("voiceschanged", load);
  }, []);

  function speak(text: string) {
    if (!voice) return;
    try {
      const synth = window.speechSynthesis;
      if (!synth) return;
      synth.cancel();
      const u = new SpeechSynthesisUtterance(speakable(text));
      u.rate = 1.0;
      u.pitch = 1.08;
      const v = pickVoice(voices.current.length ? voices.current : synth.getVoices());
      if (v) u.voice = v;
      synth.speak(u);
    } catch {
      /* ignore */
    }
  }

  // speak greeting on first interaction anywhere (autoplay policy)
  useEffect(() => {
    if (!mounted || hidden) return;
    function onFirst() {
      if (greeted.current) return;
      greeted.current = true;
      speak(`Hi ${name}, I love you`);
    }
    window.addEventListener("pointerdown", onFirst);
    return () => window.removeEventListener("pointerdown", onFirst);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, hidden, voice, name]);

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
    const d = drag.current;
    d.dragging = true;
    d.moved = false;
    d.sx = e.clientX;
    d.sy = e.clientY;
    d.ox = pos.x;
    d.oy = pos.y;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  }
  function onPointerMove(e: React.PointerEvent) {
    const d = drag.current;
    if (!d.dragging) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (Math.abs(dx) + Math.abs(dy) > 5) d.moved = true;
    setPos({
      x: Math.min(Math.max(8, d.ox + dx), window.innerWidth - W - 4),
      y: Math.min(Math.max(8, d.oy + dy), window.innerHeight - H - 4),
    });
  }
  function onPointerUp() {
    const d = drag.current;
    d.dragging = false;
    if (!d.moved) poke();
    else {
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

  function hide(e: React.MouseEvent) {
    e.stopPropagation();
    setHidden(true);
    window.speechSynthesis?.cancel();
    try {
      localStorage.setItem(HIDE_KEY, "1");
    } catch {
      /* ignore */
    }
  }
  function show() {
    setHidden(false);
    setBubble(true);
    setMsg(`I'm back! I love you \u{1F49A}`);
    try {
      localStorage.setItem(HIDE_KEY, "0");
    } catch {
      /* ignore */
    }
    setTimeout(() => setBubble(false), 5000);
  }

  if (!mounted) return null;

  // Hidden -> small launcher to bring FinBot back
  if (hidden) {
    return (
      <button
        onClick={show}
        aria-label="Show FinBot"
        title="Show FinBot"
        className="fixed bottom-24 right-4 z-50 flex h-11 w-11 items-center justify-center rounded-full border border-green/40 text-paper shadow-xl md:bottom-6 md:right-6"
        style={{ background: "linear-gradient(160deg,#3E8E76,#2F5A78)" }}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#EAF3EF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="8" width="16" height="11" rx="4" /><path d="M12 4v4" /><circle cx="12" cy="4" r="1.3" fill="#EAF3EF" /><circle cx="9.5" cy="13" r="1.2" fill="#EAF3EF" /><circle cx="14.5" cy="13" r="1.2" fill="#EAF3EF" />
        </svg>
      </button>
    );
  }

  const bubbleBelow = pos.y < 170;

  return (
    <div className="fixed z-50 select-none" style={{ left: pos.x, top: pos.y, touchAction: "none" }}>
      {bubble && (
        <div
          className="ft-pop absolute w-[210px] rounded-2xl border border-rule bg-card px-3.5 py-2.5 text-[13px] font-medium text-ink shadow-xl"
          style={bubbleBelow ? { top: H + 8, right: 0 } : { bottom: H + 8, right: 0 }}
        >
          {msg}
          <button onClick={() => setBubble(false)} aria-label="Dismiss" className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full border border-rule bg-paper text-[11px] text-ink-faint hover:text-ink">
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
          className="lovebot-bob block cursor-grab active:cursor-grabbing"
          style={{ width: W, height: H, filter: "drop-shadow(0 10px 18px rgba(22,33,31,0.35))" }}
        >
          <Robot wink={wink} />
        </button>

        {/* hide (top-left) */}
        <button onClick={hide} aria-label="Hide FinBot" title="Hide" className="absolute -left-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full border border-rule bg-paper text-ink-soft shadow hover:text-ink">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M5 12h14" /></svg>
        </button>

        {/* voice (top-right) */}
        <button onClick={toggleVoice} aria-label={voice ? "Mute FinBot" : "Unmute FinBot"} title={voice ? "Mute" : "Unmute"} className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full border border-rule bg-paper text-ink-soft shadow hover:text-ink">
          {voice ? (
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M16 8a5 5 0 0 1 0 8" /></svg>
          ) : (
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M17 9l4 6M21 9l-4 6" /></svg>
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
    <svg width="100%" height="100%" viewBox="0 0 60 68" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="botBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3E8E76" />
          <stop offset="1" stopColor="#2F5A78" />
        </linearGradient>
      </defs>
      <line x1="30" y1="4" x2="30" y2="12" stroke="#8DA0A9" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="30" cy="4" r="3.2" fill="#F4C64B" className="lovebot-ant" />
      <rect x="4" y="26" width="4" height="12" rx="2" fill="#8DA0A9" />
      <rect x="52" y="26" width="4" height="12" rx="2" fill="#8DA0A9" />
      <rect x="8" y="12" width="44" height="30" rx="11" fill="url(#botBody)" stroke="#254B3F" strokeWidth="1.5" />
      <rect x="13" y="17" width="34" height="20" rx="8" fill="#0E1513" />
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
      <path d="M24 31 q6 4 12 0" stroke="#7FE3C0" strokeWidth="2" strokeLinecap="round" fill="none" />
      <rect x="15" y="44" width="30" height="20" rx="8" fill="url(#botBody)" stroke="#254B3F" strokeWidth="1.5" />
      <rect x="6" y="46" width="8" height="4" rx="2" fill="#8DA0A9" />
      <rect x="46" y="46" width="8" height="4" rx="2" fill="#8DA0A9" />
      <path d="M30 49c-1.3-1.4-3.4-1.4-4.6 0-.8.9-.8 2.2 0 3.2l4.6 4.7 4.6-4.7c.8-1 .8-2.3 0-3.2-1.2-1.4-3.3-1.4-4.6 0z" fill="#E0645A" className="lovebot-heart" />
    </svg>
  );
}
