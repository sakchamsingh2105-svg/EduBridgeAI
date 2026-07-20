import {
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
  PolarAngleAxis,
} from "recharts";

export default function AdmissionScoreChart({ score = 0 }) {
  const data = [
    {
      name: "Admission Score",
      value: score,
      fill: "#2563eb",
    },
  ];

  return (
    <div className="relative h-80">

      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          data={data}
          innerRadius="70%"
          outerRadius="100%"
          startAngle={180}
          endAngle={0}
        >
          <PolarAngleAxis
            type="number"
            domain={[0, 100]}
            angleAxisId={0}
            tick={false}
          />

          <RadialBar
            background
            dataKey="value"
            cornerRadius={15}
          />
        </RadialBarChart>
      </ResponsiveContainer>

      {/* Center Text */}

      <div className="absolute inset-0 flex flex-col items-center justify-center">

        <h1 className="text-5xl font-bold text-blue-600">
          {score}
        </h1>

        <p className="text-gray-500 font-medium">
          /100
        </p>

      </div>

    </div>
  );
}