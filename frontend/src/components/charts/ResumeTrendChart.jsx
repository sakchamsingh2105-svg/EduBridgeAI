import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

export default function ResumeTrendChart({ resumes = [] }) {
  const chartData = resumes.map((resume, index) => ({
    name: `Review ${index + 1}`,
    score: resume.atsScore || 0,
  }));

  return (
    <ResponsiveContainer width="100%" height={320}>
      <LineChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />

        <XAxis dataKey="name" />

        <YAxis domain={[0, 100]} />

        <Tooltip />

        <Line
          type="monotone"
          dataKey="score"
          stroke="#10B981"
          strokeWidth={3}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}