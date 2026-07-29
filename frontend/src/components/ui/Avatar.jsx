export default function Avatar({
  name = "U",
  size = 50,
}) {
  return (
    <div
      className="rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold"
      style={{
        width: size,
        height: size,
      }}
    >
      {name.charAt(0).toUpperCase()}
    </div>
  );
}