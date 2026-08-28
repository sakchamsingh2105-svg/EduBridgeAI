export default function SectionTitle({
  title,
  subtitle,
  center = true,
}) {
  return (
    <div className={center ? "text-center" : ""}>
      <h2 className="text-5xl font-black text-white">
        {title}
      </h2>

      <p className="mx-auto mt-6 max-w-3xl text-xl leading-8 text-slate-300">
        {subtitle}
      </p>
    </div>
  );
}