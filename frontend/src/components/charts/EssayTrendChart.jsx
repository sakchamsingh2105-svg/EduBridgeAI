import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function EssayTrendChart({ essays }) {
  const data = essays.map((essay, index) => ({
    review: index + 1,
    score: Number(essay.score || essay.overallScore || 0),
  }));

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-6 transition-colors">

      <h2 className="text-2xl font-bold mb-6 text-slate-900 dark:text-white">
        📝 Essay Progress
      </h2>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>

          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#475569"
          />

          <XAxis
            dataKey="review"
            stroke="#94A3B8"
            tick={{ fill: "#94A3B8" }}
          />

          <YAxis
            domain={[0, 10]}
            stroke="#94A3B8"
            tick={{ fill: "#94A3B8" }}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: "#0F172A",
              border: "1px solid #334155",
              borderRadius: "12px",
              color: "#fff",
            }}
            labelStyle={{
              color: "#fff",
            }}
            itemStyle={{
              color: "#60A5FA",
            }}
          />

          <Line
            type="monotone"
            dataKey="score"
            stroke="#3B82F6"
            strokeWidth={4}
            dot={{
              r: 6,
              fill: "#3B82F6",
            }}
            activeDot={{
              r: 8,
              fill: "#2563EB",
            }}
          />

        </LineChart>
      </ResponsiveContainer>

    </div>
  );
}