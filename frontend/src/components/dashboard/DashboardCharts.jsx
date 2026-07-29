import EssayTrendChart from "../charts/EssayTrendChart";
import ResumeTrendChart from "../charts/ResumeTrendChart";
import ApplicationTrendChart from "../charts/ApplicationTrendChart";
import InterviewTrendChart from "../charts/InterviewTrendChart";
import AdmissionScoreChart from "../charts/AdmissionScoreChart";
import WeeklyActivityChart from "../charts/WeeklyActivityChart";

export default function DashboardCharts({
  analytics,
  dashboard,
  admissionScore,
}) {
  return (
    <section className="space-y-10">

      {/* Resume */}

      <ChartCard title="📄 Resume Improvement">

        <ResumeTrendChart
          resumes={analytics.resumes}
        />

      </ChartCard>

      {/* Essay */}

      <ChartCard title="📝 Essay Review Progress">

        <EssayTrendChart
          essays={analytics.essays}
        />

      </ChartCard>

      {/* Grid */}

      <div className="grid gap-8 lg:grid-cols-2">

        <ChartCard title="📚 Application Status">

          <ApplicationTrendChart
            applications={dashboard.applications}
          />

        </ChartCard>

        <ChartCard title="🎤 Interview Performance">

          <InterviewTrendChart
            interviews={analytics.interviews}
          />

        </ChartCard>

      </div>

      {/* Weekly */}

      <ChartCard title="📅 Weekly Activity">

        <WeeklyActivityChart
          analytics={analytics}
        />

      </ChartCard>

      {/* Admission Score */}

      <ChartCard title="🎯 Admission Readiness">

        <AdmissionScoreChart
          score={admissionScore}
        />

      </ChartCard>

    </section>
  );
}

function ChartCard({
  title,
  children,
}) {
  return (
    <div
      className="
        rounded-3xl
        bg-white
        dark:bg-slate-900
        border
        border-slate-200
        dark:border-slate-800
        shadow-lg
        p-8
        transition-all
        duration-300
        hover:shadow-2xl
      "
    >

      <h2 className="mb-8 text-2xl font-bold text-slate-900 dark:text-white">

        {title}

      </h2>

      {children}

    </div>
  );
}