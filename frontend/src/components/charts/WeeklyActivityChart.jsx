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
  "#3b82f6",
  "#60a5fa",
  "#38bdf8",
  "#06b6d4",
  "#0891b2",
  "#0e7490",
];

export default function WeeklyActivityChart({
  essays = [],
  resumes = [],
  interviews = [],
  applications = [],
}) {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const data = days.map((day) => ({
    day,
    activity: 0,
  }));

  function addActivity(items) {
    items.forEach((item) => {
      const date = item.createdAt?.toDate
        ? item.createdAt.toDate()
        : item.createdAt
        ? new Date(item.createdAt)
        : null;

      if (!date) return;

      data[date.getDay()].activity += 1;
    });
  }

  addActivity(essays);
  addActivity(resumes);
  addActivity(interviews);
  addActivity(applications);

  const hasData = data.some((d) => d.activity > 0);

  const displayData = hasData
    ? data
    : [
        { day: "Sun", activity: 1 },
        { day: "Mon", activity: 3 },
        { day: "Tue", activity: 5 },
        { day: "Wed", activity: 4 },
        { day: "Thu", activity: 6 },
        { day: "Fri", activity: 4 },
        { day: "Sat", activity: 2 },
      ];

  return (
    <div className="h-[360px] w-full">

      <ResponsiveContainer width="100%" height="100%">

        <BarChart
          data={displayData}
          margin={{
            top: 20,
            right: 20,
            left: 0,
            bottom: 0,
          }}
        >

          <CartesianGrid
            strokeDasharray="4 4"
            stroke="#CBD5E1"
            opacity={0.25}
          />

          <XAxis
            dataKey="day"
            axisLine={false}
            tickLine={false}
            tick={{
              fill: "#64748B",
              fontSize: 13,
              fontWeight: 600,
            }}
          />

          <YAxis
            allowDecimals={false}
            axisLine={false}
            tickLine={false}
            tick={{
              fill: "#64748B",
              fontSize: 13,
            }}
          />

          <Tooltip
            cursor={{
              fill: "rgba(37,99,235,.08)",
            }}
            contentStyle={{
              borderRadius: "18px",
              border: "none",
              boxShadow:
                "0 16px 40px rgba(0,0,0,.18)",
            }}
          />

          <Bar
            dataKey="activity"
            radius={[12, 12, 0, 0]}
            animationDuration={1800}
          >

            {displayData.map((entry, index) => (
              <Cell
                key={entry.day}
                fill={COLORS[index]}
              />
            ))}

          </Bar>

        </BarChart>

      </ResponsiveContainer>

    </div>
  );
}