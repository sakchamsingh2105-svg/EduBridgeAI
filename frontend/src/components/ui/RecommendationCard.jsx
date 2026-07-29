export default function RecommendationCard({ text }) {
  return (
    <div
      className="
      flex
      items-start
      gap-5
      rounded-2xl
      border
      border-blue-200
      dark:border-slate-700
      bg-blue-50
      dark:bg-slate-800
      p-6
      transition-all
      duration-300
      hover:shadow-lg
    "
    >

      <div className="text-4xl">
        💡
      </div>

      <div>

        <h3 className="font-bold text-slate-900 dark:text-white mb-2">
          Recommendation
        </h3>

        <p className="leading-7 text-slate-600 dark:text-slate-300">
          {text}
        </p>

      </div>

    </div>
  );
}