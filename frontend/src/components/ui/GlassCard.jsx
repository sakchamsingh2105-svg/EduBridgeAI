export default function GlassCard({
  children,
  className = "",
}) {
  return (
    <div
      className={`
        rounded-3xl
        border
        border-white/20
        bg-white/70
        dark:bg-slate-900/70
        backdrop-blur-xl
        shadow-xl
        ${className}
      `}
    >
      {children}
    </div>
  );
}