import clsx from "clsx";

export default function Card({
  children,
  className,
}) {
  return (
    <div
      className={clsx(
        "rounded-3xl",
        "border border-white/10",
        "bg-white/5",
        "backdrop-blur-xl",
        "shadow-2xl",
        "transition-all duration-300",
        "hover:-translate-y-1",
        className
      )}
    >
      {children}
    </div>
  );
}