export default function Button({
  children,
  loading = false,
  variant = "primary",
  className = "",
  ...props
}) {
  const variants = {
    primary:
      "bg-blue-600 hover:bg-blue-700 text-white",

    secondary:
      "bg-red-500 hover:bg-red-600 text-white",

    success:
      "bg-green-600 hover:bg-green-700 text-white",

    outline:
      "border border-blue-600 text-blue-600 hover:bg-blue-50",
  };

  return (
    <button
      {...props}
      disabled={loading || props.disabled}
      className={`
        px-6
        py-3
        rounded-xl
        font-semibold
        transition
        duration-300
        disabled:opacity-50
        disabled:cursor-not-allowed
        ${variants[variant]}
        ${className}
      `}
    >
      {loading ? "Loading..." : children}
    </button>
  );
}