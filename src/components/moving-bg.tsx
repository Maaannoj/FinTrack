// Faint, slowly drifting gradient blobs behind content. Pure CSS, respects
// reduced-motion (animations are neutralized globally in that case).
export function MovingBg({ intensity = 1 }: { intensity?: number }) {
  const blob = (color: string, anim: string, style: React.CSSProperties): React.CSSProperties => ({
    position: "absolute",
    borderRadius: "9999px",
    filter: "blur(70px)",
    opacity: 0.4 * intensity,
    background: `radial-gradient(circle, rgb(${color}) 0%, transparent 70%)`,
    animation: `${anim} 22s ease-in-out infinite`,
    ...style,
  });

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div style={blob("var(--glow-1)", "ft-drift-1", { top: "-10%", left: "-5%", width: "45vw", height: "45vw" })} />
      <div style={blob("var(--glow-2)", "ft-drift-2", { top: "20%", right: "-10%", width: "40vw", height: "40vw", animationDelay: "-7s" })} />
      <div style={blob("var(--glow-3)", "ft-drift-3", { bottom: "-15%", left: "25%", width: "38vw", height: "38vw", animationDelay: "-13s" })} />
    </div>
  );
}
