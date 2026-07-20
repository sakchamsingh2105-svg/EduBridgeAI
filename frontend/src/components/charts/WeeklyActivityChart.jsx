import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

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

  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />

          <XAxis dataKey="day" />

          <YAxis allowDecimals={false} />

          <Tooltip />

          <Bar
            dataKey="activity"
            fill="#3b82f6"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}