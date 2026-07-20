import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

export default function ApplicationTrendChart({ applications }) {
  const submitted = applications.filter(
    (a) => a.status === "Submitted"
  ).length;

  const pending = applications.filter(
    (a) => a.status === "Pending"
  ).length;

  const accepted = applications.filter(
    (a) => a.status === "Accepted"
  ).length;

  const rejected = applications.filter(
    (a) => a.status === "Rejected"
  ).length;

  const data = [
    { name: "Pending", value: pending },
    { name: "Submitted", value: submitted },
    { name: "Accepted", value: accepted },
    { name: "Rejected", value: rejected },
  ];

  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />

          <XAxis dataKey="name" />

          <YAxis />

          <Tooltip />

          <Bar dataKey="value" fill="#2563eb" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}