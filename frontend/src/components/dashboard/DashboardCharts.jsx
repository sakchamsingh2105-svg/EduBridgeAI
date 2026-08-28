import AnalyticsSummary from "../charts/AnalyticsSummary";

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
    <section className="mb-16 w-full min-w-0">

      {/* =====================================================
          HEADING
      ====================================================== */}

      <div className="mb-10">
        <h2 className="text-4xl font-black text-slate-900 dark:text-white">
          📊 Analytics Dashboard
        </h2>

        <p className="mt-3 text-lg text-slate-500 dark:text-slate-400">
          AI powered insights into your admission journey.
        </p>
      </div>

      {/* =====================================================
          EXECUTIVE SUMMARY
      ====================================================== */}

      <div className="w-full min-w-0">
        <AnalyticsSummary />
      </div>

      {/* =====================================================
          CHARTS
      ====================================================== */}

      <div className="mt-12 space-y-10 w-full min-w-0">

        {/* =================================================
            FIRST ROW
        ================================================== */}

        <div className="grid w-full min-w-0 grid-cols-1 xl:grid-cols-2 gap-8">

          {/* Admission Readiness */}

          <ChartCard title="🎯 Admission Readiness">
            <div className="w-full min-w-0 overflow-hidden">
              <AdmissionScoreChart
                score={admissionScore}
              />
            </div>
          </ChartCard>

          {/* Application Status */}

          <ChartCard title="📚 Application Status">
            <div className="w-full min-w-0 overflow-hidden">
              <ApplicationTrendChart
                applications={dashboard.applications}
              />
            </div>
          </ChartCard>

        </div>

        {/* =================================================
            ESSAY
        ================================================== */}

        <ChartCard title="📝 Essay Review Progress">
          <div className="w-full min-w-0 overflow-hidden">
            <EssayTrendChart
              essays={analytics.essays}
            />
          </div>
        </ChartCard>

        {/* =================================================
            RESUME
        ================================================== */}

        <ChartCard title="📄 Resume Improvement">
          <div className="w-full min-w-0 overflow-hidden">
            <ResumeTrendChart
              resumes={analytics.resumes}
            />
          </div>
        </ChartCard>

        {/* =================================================
            WEEKLY ACTIVITY
        ================================================== */}

        <ChartCard title="📅 Weekly Activity">
          <div className="w-full min-w-0 overflow-hidden">
            <WeeklyActivityChart
              analytics={analytics}
            />
          </div>
        </ChartCard>

        {/* =================================================
            INTERVIEW
        ================================================== */}

        <ChartCard title="🎤 Interview Performance">
          <div className="w-full min-w-0 overflow-hidden">
            <InterviewTrendChart
              interviews={analytics.interviews}
            />
          </div>
        </ChartCard>

      </div>
    </section>
  );
}


/* ============================================================
   CHART CARD
============================================================ */

function ChartCard({
  title,
  children,
}) {
  return (
    <div
      className="
        relative
        w-full
        min-w-0
        overflow-hidden

        rounded-[30px]

        border
        border-slate-200
        dark:border-slate-800

        bg-white
        dark:bg-slate-900

        p-6
        sm:p-8

        shadow-xl
        hover:shadow-2xl

        transition-all
        duration-300
      "
    >

      {/* Decorative Background */}

      <div
        className="
          pointer-events-none
          absolute
          right-0
          top-0
          h-32
          w-32
          rounded-full
          bg-blue-500/5
          blur-3xl
        "
      />

      {/* Content */}

      <div className="relative w-full min-w-0">

        <h2
          className="
            mb-8
            text-xl
            sm:text-2xl
            font-bold
            text-slate-900
            dark:text-white
            break-words
          "
        >
          {title}
        </h2>

        <div className="w-full min-w-0 max-w-full overflow-hidden">
          {children}
        </div>

      </div>
    </div>
  );
}