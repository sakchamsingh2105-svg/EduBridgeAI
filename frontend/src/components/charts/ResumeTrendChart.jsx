import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export default function ResumeTrendChart({ resumes }) {

  const data =
    resumes?.length > 0
      ? resumes.map((resume, index) => ({
          version: `V${index + 1}`,
          ats: resume.atsScore || resume.score || 70,
        }))
      : [
          { version: "V1", ats: 58 },
          { version: "V2", ats: 67 },
          { version: "V3", ats: 76 },
          { version: "V4", ats: 85 },
          { version: "V5", ats: 92 },
        ];

  return (
    <div className="h-[360px] w-full">

      <ResponsiveContainer
        width="100%"
        height="100%"
      >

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
              id="resumeGradient"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >

              <stop
                offset="0%"
                stopColor="#10b981"
                stopOpacity={0.9}
              />

              <stop
                offset="100%"
                stopColor="#34d399"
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
            dataKey="version"
            axisLine={false}
            tickLine={false}
            tick={{
              fill: "#64748B",
              fontSize: 12,
            }}
          />

          <YAxis
            domain={[0, 100]}
            axisLine={false}
            tickLine={false}
            tick={{
              fill: "#64748B",
              fontSize: 12,
            }}
          />

          <Tooltip
            contentStyle={{
              borderRadius: "16px",
              border: "none",
              boxShadow:
                "0 12px 40px rgba(0,0,0,.15)",
            }}
          />

          <Area
            type="monotone"
            dataKey="ats"
            stroke="#10b981"
            strokeWidth={4}
            fill="url(#resumeGradient)"
            animationDuration={1800}
          />

        </AreaChart>

      </ResponsiveContainer>

    </div>
  );
}