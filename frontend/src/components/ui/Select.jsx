export default function Select({
  className = "",
  children,
  ...props
}) {
  return (
    <select
      className={`
        w-full
        rounded-xl
        border
        border-slate-300
        dark:border-slate-700
        bg-white
        dark:bg-slate-900
        px-4
        py-3
        outline-none
        focus:ring-2
        focus:ring-blue-500
        transition
        ${className}
      `}
      {...props}
    >
      {children}
    </select>
  );
}