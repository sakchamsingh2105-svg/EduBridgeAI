import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export default function InterviewTrendChart({ interviews }) {
  const data = interviews.map((item, index) => ({
    session: index + 1,
    score: item.score || 0,
  }));

  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />

          <XAxis dataKey="session" />

          <YAxis domain={[0, 100]} />

          <Tooltip />

          <Area
            type="monotone"
            dataKey="score"
            stroke="#7c3aed"
            fill="#c4b5fd"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}