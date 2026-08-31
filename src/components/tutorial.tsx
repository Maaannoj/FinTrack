"use client";

import { useEffect, useState } from "react";

const KEY = "ft_tutorial_done";

const STEPS: { title: string; body: string; emoji: string }[] = [
  {
    emoji: "\u{1F44B}",
    title: "Welcome to FinTrack",
    body: "A calm place to track what you spend and see where your money goes. Here is the 20-second tour.",
  },
  {
    emoji: "\u{1F4DD}",
    title: "Record is home base",
    body: "The red Record tab is where you log expenses and income. Add them one at a time, or bulk-import a CSV.",
  },
  {
    emoji: "\u{1F4C5}",
    title: "See it on the calendar",
    body: "Every day is shaded by how much you spent. Tap any day to see what happened and add to it.",
  },
  {
    emoji: "\u{1F4CA}",
    title: "Charts that tell a story",
    body: "The dashboard and Stats turn your entries into clear pictures. Pick any date range and choose which charts you want.",
  },
  {
    emoji: "\u{2699}\u{FE0F}",
    title: "Make it yours",
    body: "Switch between light and dark, change your currency, and try the live converter - all from the top bar. That is it, enjoy!",
  },
];

export function Tutorial() {
  const [show, setShow] = useState(false);
  const [i, setI] = useState(0);

  useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) setShow(true);
    } catch {
      /* ignore */
    }
  }, []);

  function done() {
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      /* ignore */
    }
    setShow(false);
  }

  if (!show) return null;
  const step = STEPS[i];
  const last = i === STEPS.length - 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ground/40 p-4 backdrop-blur-sm">
      <div className="ft-pop w-full max-w-md rounded-2xl border border-rule bg-card p-7 shadow-2xl">
        <div className="text-[40px] leading-none">{step.emoji}</div>
        <h2 className="display mt-3 text-[22px] font-extrabold tracking-tight">{step.title}</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{step.body}</p>

        <div className="mt-6 flex items-center justify-between">
          <div className="flex gap-1.5">
            {STEPS.map((_, idx) => (
              <span key={idx} className={"h-1.5 rounded-full transition-all " + (idx === i ? "w-5 bg-green" : "w-1.5 bg-rule")} />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={done} className="rounded-xs px-3 py-2 text-[13.5px] font-medium text-ink-faint hover:text-ink">
              Skip
            </button>
            <button
              onClick={() => (last ? done() : setI(i + 1))}
              className="rounded-xs bg-ground px-5 py-2 text-[13.5px] font-semibold text-paper hover:bg-ground/90"
            >
              {last ? "Get started" : "Next"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
