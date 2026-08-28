import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from "recharts";

const COLORS = [
  "#2563eb",
  "#10b981",
  "#f59e0b",
  "#ef4444",
];

export default function ApplicationTrendChart({ applications }) {
  const submitted =
    applications?.filter((a) => a.status === "Submitted").length || 4;

  const accepted =
    applications?.filter((a) => a.status === "Accepted").length || 2;

  const pending =
    applications?.filter((a) => a.status === "Pending").length || 3;

  const rejected =
    applications?.filter((a) => a.status === "Rejected").length || 1;

  const data = [
    {
      name: "Submitted",
      value: submitted,
    },
    {
      name: "Accepted",
      value: accepted,
    },
    {
      name: "Pending",
      value: pending,
    },
    {
      name: "Rejected",
      value: rejected,
    },
  ];

  return (
    <div className="h-[360px] w-full">

      <ResponsiveContainer width="100%" height="100%">

        <BarChart
          data={data}
          layout="vertical"
          margin={{
            top: 10,
            right: 30,
            left: 30,
            bottom: 10,
          }}
        >

          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#CBD5E1"
            opacity={0.2}
          />

          <XAxis
            type="number"
            allowDecimals={false}
            axisLine={false}
            tickLine={false}
            tick={{
              fill: "#64748B",
            }}
          />

          <YAxis
            type="category"
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{
              fill: "#475569",
              fontSize: 13,
              fontWeight: 600,
            }}
          />

          <Tooltip
            cursor={{
              fill: "rgba(37,99,235,.08)",
            }}
            contentStyle={{
              borderRadius: "16px",
              border: "none",
              boxShadow:
                "0 12px 40px rgba(0,0,0,.15)",
            }}
          />

          <Bar
            dataKey="value"
            radius={[12, 12, 12, 12]}
            animationDuration={1800}
          >

            {data.map((entry, index) => (
              <Cell
                key={entry.name}
                fill={COLORS[index]}
              />
            ))}

          </Bar>

        </BarChart>

      </ResponsiveContainer>

    </div>
  );
}