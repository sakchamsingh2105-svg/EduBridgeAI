export default function InputField({
  label,
  value,
  onChange,
  type = "text",
  placeholder = "",
}) {
  return (
    <div>

      <label className="font-semibold block mb-2">
        {label}
      </label>

      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="
          w-full
          rounded-xl
          border
          border-slate-300
          p-3
          outline-none
          focus:ring-2
          focus:ring-blue-500
          focus:border-blue-500
        "
      />

    </div>
  );
}