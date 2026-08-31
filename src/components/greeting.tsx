"use client";

import { useEffect, useState } from "react";

// Greeting based on the viewer's LOCAL time (fixes the server-UTC bug).
export function Greeting({ name }: { name: string }) {
  const [word, setWord] = useState("Hello");

  useEffect(() => {
    const h = new Date().getHours();
    setWord(h < 5 ? "Good evening" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening");
  }, []);

  return (
    <>
      {word}, {name}
    </>
  );
}
