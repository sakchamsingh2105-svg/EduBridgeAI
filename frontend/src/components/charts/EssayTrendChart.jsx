import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export default function EssayTrendChart({ essays }) {
  const data =
    essays?.length > 0
      ? essays.map((essay, index) => ({
          name: `Essay ${index + 1}`,
          score: essay.score || 75,
        }))
      : [
          { name: "Essay 1", score: 65 },
          { name: "Essay 2", score: 72 },
          { name: "Essay 3", score: 80 },
          { name: "Essay 4", score: 86 },
          { name: "Essay 5", score: 91 },
        ];

  return (
    <div className="h-[360px] w-full">

      <ResponsiveContainer width="100%" height="100%">

        <AreaChart
          data={data}
          margin={{
            top: 20,
            right: 20,
            left: 0,
            bottom: 0,
          }}
        >

          <defs>

            <linearGradient
              id="essayGradient"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >

              <stop
                offset="0%"
                stopColor="#2563eb"
                stopOpacity={0.9}
              />

              <stop
                offset="100%"
                stopColor="#06b6d4"
                stopOpacity={0}
              />

            </linearGradient>

          </defs>

          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#CBD5E1"
            opacity={0.25}
          />

          <XAxis
            dataKey="name"
            tick={{
              fill: "#64748B",
              fontSize: 12,
            }}
            tickLine={false}
            axisLine={false}
          />

          <YAxis
            domain={[0, 100]}
            tick={{
              fill: "#64748B",
              fontSize: 12,
            }}
            tickLine={false}
            axisLine={false}
          />

          <Tooltip
            contentStyle={{
              borderRadius: "16px",
              border: "none",
              boxShadow:
                "0 10px 40px rgba(0,0,0,.15)",
            }}
          />

          <Area
            type="monotone"
            dataKey="score"
            stroke="#2563eb"
            strokeWidth={4}
            fill="url(#essayGradient)"
            animationDuration={1800}
          />

        </AreaChart>

      </ResponsiveContainer>

    </div>
  );
}