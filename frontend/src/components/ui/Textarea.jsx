export default function Textarea({
  name,
  rows = 5,
  value,
  onChange,
  placeholder = "",
}) {
  return (
    <textarea
      name={name}
      rows={rows}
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
        resize-none
        focus:ring-2
        focus:ring-blue-500
        focus:border-blue-500
      "
    />
  );
}