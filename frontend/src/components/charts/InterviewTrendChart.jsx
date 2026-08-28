import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export default function InterviewTrendChart({ interviews = [] }) {
  const data =
    interviews.length > 0
      ? interviews.map((item, index) => ({
          session: `#${index + 1}`,
          score: item.score || 0,
        }))
      : [
          { session: "#1", score: 65 },
          { session: "#2", score: 72 },
          { session: "#3", score: 78 },
          { session: "#4", score: 84 },
          { session: "#5", score: 91 },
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
              id="interviewGradient"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor="#8B5CF6"
                stopOpacity={0.9}
              />

              <stop
                offset="100%"
                stopColor="#8B5CF6"
                stopOpacity={0.05}
              />
            </linearGradient>
          </defs>

          <CartesianGrid
            strokeDasharray="4 4"
            stroke="#CBD5E1"
            opacity={0.3}
          />

          <XAxis
            dataKey="session"
            axisLine={false}
            tickLine={false}
            tick={{
              fill: "#64748B",
              fontSize: 13,
              fontWeight: 600,
            }}
          />

          <YAxis
            domain={[0, 100]}
            axisLine={false}
            tickLine={false}
            tick={{
              fill: "#64748B",
              fontSize: 13,
            }}
          />

          <Tooltip
            cursor={{
              stroke: "#8B5CF6",
              strokeWidth: 2,
            }}
            contentStyle={{
              background: "#0F172A",
              border: "none",
              borderRadius: "18px",
              color: "#ffffff",
              boxShadow: "0 20px 40px rgba(0,0,0,.25)",
            }}
            labelStyle={{
              color: "#CBD5E1",
            }}
          />

          <Area
            type="monotone"
            dataKey="score"
            stroke="#8B5CF6"
            strokeWidth={4}
            fill="url(#interviewGradient)"
            animationDuration={1500}
            activeDot={{
              r: 8,
              fill: "#ffffff",
              stroke: "#8B5CF6",
              strokeWidth: 3,
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}