export default function SettingSwitch({
  title,
  description,
  checked,
  onChange,
  disabled = false,
}) {
  return (
    <div className="flex items-center justify-between gap-6 py-5">
      <div className="flex-1 pr-6">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
          {title}
        </h3>

        {description && (
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 leading-6">
            {description}
          </p>
        )}
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={onChange}
        disabled={disabled}
        className={`
          relative
          shrink-0
          w-14
          h-8
          rounded-full
          transition-all
          duration-300
          ease-in-out
          focus:outline-none
          focus:ring-4
          focus:ring-blue-300
          dark:focus:ring-blue-800
          ${
            checked
              ? "bg-blue-600"
              : "bg-slate-300 dark:bg-slate-600"
          }
          ${
            disabled
              ? "opacity-50 cursor-not-allowed"
              : "cursor-pointer"
          }
        `}
      >
        <span
          className={`
            absolute
            top-1
            left-1
            w-6
            h-6
            rounded-full
            bg-white
            shadow-md
            transition-transform
            duration-300
            ease-in-out
            ${
              checked
                ? "translate-x-6"
                : "translate-x-0"
            }
          `}
        />
      </button>
    </div>
  );
}