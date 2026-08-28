import { useEffect, useMemo, useState } from "react";

import { auth } from "../firebase";
import { getAnalytics } from "../services/admissionAnalyticsService";

import Sidebar from "../components/sidebar/Sidebar";


// ============================================================
// CONSTANTS
// ============================================================

const STATUS_ORDER = [
  "Not Started",
  "In Progress",
  "Submitted",
  "Accepted",
  "Rejected",
];

const REQUIREMENTS = [
  {
    key: "essay",
    label: "Essay",
    icon: "📝",
    completed: ["Complete"],
  },
  {
    key: "resume",
    label: "Resume",
    icon: "📄",
    completed: ["Complete"],
  },
  {
    key: "recommendation",
    label: "Recommendation",
    icon: "✉️",
    completed: ["Complete"],
  },
  {
    key: "sat",
    label: "SAT",
    icon: "📚",
    completed: ["Submitted"],
  },
];


// ============================================================
// HELPERS
// ============================================================

function safeNumber(value, fallback = 0) {
  const number = Number(value);

  return Number.isFinite(number) ? number : fallback;
}


function clamp(value, min = 0, max = 100) {
  return Math.min(max, Math.max(min, value));
}


function normalizeResumeScore(value) {
  const score = safeNumber(value);

  if (score <= 0) return 0;

  // Resume analyzer generally returns /10.
  if (score <= 10) {
    return Math.round(score * 10);
  }

  return clamp(Math.round(score));
}


function normalizeEssayScore(value) {
  const score = safeNumber(value);

  if (score <= 0) return 0;

  return clamp(Math.round(score));
}


function getDaysLeft(deadline) {
  if (!deadline) return null;

  const date = new Date(deadline);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const today = new Date();

  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);

  return Math.ceil(
    (date.getTime() - today.getTime()) / 86400000
  );
}


function getDeadlineState(deadline) {
  const days = getDaysLeft(deadline);

  if (days === null) {
    return {
      label: "No deadline",
      color: "slate",
      urgent: false,
      risk: 0,
    };
  }

  if (days < 0) {
    return {
      label: "Deadline passed",
      color: "red",
      urgent: true,
      risk: 100,
    };
  }

  if (days === 0) {
    return {
      label: "Due today",
      color: "red",
      urgent: true,
      risk: 100,
    };
  }

  if (days <= 3) {
    return {
      label: `${days} day${days === 1 ? "" : "s"} left`,
      color: "red",
      urgent: true,
      risk: 90,
    };
  }

  if (days <= 7) {
    return {
      label: `${days} days left`,
      color: "orange",
      urgent: true,
      risk: 70,
    };
  }

  if (days <= 14) {
    return {
      label: `${days} days left`,
      color: "yellow",
      urgent: false,
      risk: 50,
    };
  }

  if (days <= 30) {
    return {
      label: `${days} days left`,
      color: "blue",
      urgent: false,
      risk: 25,
    };
  }

  return {
    label: `${days} days left`,
    color: "green",
    urgent: false,
    risk: 5,
  };
}


function getStatusClass(status) {
  switch (status) {
    case "Accepted":
      return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";

    case "Submitted":
      return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400";

    case "In Progress":
      return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400";

    case "Rejected":
      return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";

    default:
      return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
  }
}


function getDeadlineClass(state) {
  switch (state.color) {
    case "red":
      return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";

    case "orange":
      return "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400";

    case "yellow":
      return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400";

    case "blue":
      return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400";

    case "green":
      return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";

    default:
      return "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400";
  }
}


function formatDate(date) {
  if (!date) return "Not specified";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Not specified";
  }

  return parsed.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}


function requirementComplete(application, requirement) {
  return requirement.completed.includes(
    application?.[requirement.key]
  );
}


// ============================================================
// MAIN COMPONENT
// ============================================================

export default function AdmissionAnalytics() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [analytics, setAnalytics] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    loadAnalytics();
  }, []);


  async function loadAnalytics(isRefresh = false) {
    if (!auth.currentUser) {
      setLoading(false);
      setError("Please log in to view your admission analytics.");
      return;
    }

    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const data = await getAnalytics(
        auth.currentUser.uid
      );

      const resumes = Array.isArray(data?.resumes)
        ? data.resumes
        : [];

      const essays = Array.isArray(data?.essays)
        ? data.essays
        : [];

      const applications = Array.isArray(data?.applications)
        ? data.applications
        : [];

      const latestResume =
        resumes.length > 0 ? resumes[0] : null;

      const latestEssay =
        essays.length > 0 ? essays[0] : null;


      // --------------------------------------------------------
      // CORE SCORES
      // --------------------------------------------------------

      const resumeScore = normalizeResumeScore(
        latestResume?.resumeScore
      );

      const essayScore = normalizeEssayScore(
        latestEssay?.overallScore
      );


      // --------------------------------------------------------
      // APPLICATION METRICS
      // --------------------------------------------------------

      const totalApplications =
        applications.length;

      const submittedApplications =
        applications.filter(
          (app) =>
            app.status === "Submitted" ||
            app.status === "Accepted"
        ).length;

      const acceptedApplications =
        applications.filter(
          (app) => app.status === "Accepted"
        ).length;

      const rejectedApplications =
        applications.filter(
          (app) => app.status === "Rejected"
        ).length;

      const inProgressApplications =
        applications.filter(
          (app) => app.status === "In Progress"
        ).length;

      const notStartedApplications =
        applications.filter(
          (app) => app.status === "Not Started"
        ).length;


      const averageProgress =
        totalApplications === 0
          ? 0
          : Math.round(
              applications.reduce(
                (sum, app) =>
                  sum +
                  clamp(
                    safeNumber(app.progress)
                  ),
                0
              ) / totalApplications
            );


      // --------------------------------------------------------
      // DEADLINE ANALYSIS
      // --------------------------------------------------------

      const activeApplications =
        applications.filter(
          (app) =>
            app.status !== "Accepted" &&
            app.status !== "Rejected"
        );


      const deadlineAlerts =
        activeApplications.filter(
          (app) =>
            getDeadlineState(app.deadline).urgent
        );


      const passedDeadlines =
        applications.filter(
          (app) =>
            getDaysLeft(app.deadline) !== null &&
            getDaysLeft(app.deadline) < 0 &&
            app.status !== "Submitted" &&
            app.status !== "Accepted" &&
            app.status !== "Rejected"
        );


      const upcomingDeadlines =
        activeApplications
          .filter(
            (app) =>
              getDaysLeft(app.deadline) !== null &&
              getDaysLeft(app.deadline) >= 0
          )
          .sort(
            (a, b) =>
              (getDaysLeft(a.deadline) ?? 999999) -
              (getDaysLeft(b.deadline) ?? 999999)
          );


      // --------------------------------------------------------
      // REQUIREMENT ANALYSIS
      // --------------------------------------------------------

      const requirementStats =
        REQUIREMENTS.map((requirement) => {
          const completed =
            applications.filter((app) =>
              requirementComplete(
                app,
                requirement
              )
            ).length;

          const percentage =
            totalApplications === 0
              ? 0
              : Math.round(
                  (completed /
                    totalApplications) *
                    100
                );

          return {
            ...requirement,
            completed,
            percentage,
          };
        });


      const totalRequirementSlots =
        totalApplications *
        REQUIREMENTS.length;

      const completedRequirementSlots =
        requirementStats.reduce(
          (sum, item) =>
            sum + item.completed,
          0
        );

      const requirementCompletion =
        totalRequirementSlots === 0
          ? 0
          : Math.round(
              (completedRequirementSlots /
                totalRequirementSlots) *
                100
            );


      // --------------------------------------------------------
      // APPLICATION STATUS BREAKDOWN
      // --------------------------------------------------------

      const statusBreakdown =
        STATUS_ORDER.map((status) => ({
          status,
          count: applications.filter(
            (app) =>
              app.status === status
          ).length,
        }));


      // --------------------------------------------------------
      // DEADLINE RISK
      // --------------------------------------------------------

      const averageDeadlineRisk =
        activeApplications.length === 0
          ? 0
          : Math.round(
              activeApplications.reduce(
                (sum, app) =>
                  sum +
                  getDeadlineState(
                    app.deadline
                  ).risk,
                0
              ) / activeApplications.length
            );


      // --------------------------------------------------------
      // READINESS
      //
      // Balanced model:
      // Resume: 20%
      // Essay: 20%
      // Applications: 25%
      // Requirements: 20%
      // Deadline management: 15%
      // --------------------------------------------------------

      const resumeComponent =
        resumeScore;

      const essayComponent =
        essayScore;

      const applicationComponent =
        averageProgress;

      const requirementComponent =
        requirementCompletion;

      const deadlineComponent =
        clamp(100 - averageDeadlineRisk);

      const readiness = clamp(
        Math.round(
          resumeComponent * 0.20 +
          essayComponent * 0.20 +
          applicationComponent * 0.25 +
          requirementComponent * 0.20 +
          deadlineComponent * 0.15
        )
      );


      // --------------------------------------------------------
      // ACCEPTANCE / SUBMISSION RATE
      // --------------------------------------------------------

      const submissionRate =
        totalApplications === 0
          ? 0
          : Math.round(
              (submittedApplications /
                totalApplications) *
                100
            );


      const acceptanceRate =
        submittedApplications === 0
          ? 0
          : Math.round(
              (acceptedApplications /
                submittedApplications) *
                100
            );


      setAnalytics({
        resumeScore,
        essayScore,
        readiness,

        totalApplications,
        submittedApplications,
        acceptedApplications,
        rejectedApplications,
        inProgressApplications,
        notStartedApplications,

        averageProgress,
        submissionRate,
        acceptanceRate,

        requirementCompletion,
        requirementStats,

        deadlineAlerts,
        passedDeadlines,
        upcomingDeadlines,
        averageDeadlineRisk,

        statusBreakdown,

        latestResume,
        latestEssay,

        resumesCount: resumes.length,
        essaysCount: essays.length,
      });
    } catch (err) {
      console.error(
        "❌ Failed to load admission analytics:",
        err
      );

      setError(
        "We couldn't load your admission analytics right now."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }


  // ==========================================================
  // DERIVED INSIGHTS
  // ==========================================================

  const insights = useMemo(() => {
    if (!analytics) return null;

    const strengths = [];
    const priorities = [];
    const recommendations = [];


    // Resume

    if (analytics.resumeScore >= 80) {
      strengths.push({
        icon: "📄",
        title: "Strong Resume",
        text: "Your latest resume is one of the stronger parts of your application.",
      });
    } else {
      priorities.push({
        icon: "📄",
        title: "Strengthen your resume",
        text: "Focus on measurable impact, leadership, technical projects, and concrete achievements.",
      });
    }


    // Essay

    if (analytics.essayScore >= 80) {
      strengths.push({
        icon: "📝",
        title: "Strong Essay",
        text: "Your latest essay analysis indicates a strong foundation.",
      });
    } else {
      priorities.push({
        icon: "📝",
        title: "Improve your essays",
        text: "Prioritize specificity, reflection, storytelling, and a distinctive personal voice.",
      });
    }


    // Applications

    if (
      analytics.totalApplications > 0 &&
      analytics.submissionRate >= 70
    ) {
      strengths.push({
        icon: "🎓",
        title: "Application Momentum",
        text: "A large portion of your tracked applications are already submitted.",
      });
    } else {
      priorities.push({
        icon: "🎓",
        title: "Increase application progress",
        text: "Move your universities from planning into active preparation and submission.",
      });
    }


    // Requirements

    if (analytics.requirementCompletion >= 75) {
      strengths.push({
        icon: "✅",
        title: "Requirements Under Control",
        text: "Most tracked core requirements are complete.",
      });
    } else {
      priorities.push({
        icon: "☑️",
        title: "Complete missing requirements",
        text: "Several core application requirements still need attention.",
      });
    }


    // Deadline risk

    if (analytics.deadlineAlerts.length > 0) {
      priorities.unshift({
        icon: "⏰",
        title: "Deadline risk detected",
        text: `${analytics.deadlineAlerts.length} active application${analytics.deadlineAlerts.length === 1 ? "" : "s"} need urgent attention.`,
      });
    } else if (
      analytics.totalApplications > 0 &&
      analytics.averageDeadlineRisk < 25
    ) {
      strengths.push({
        icon: "⏱️",
        title: "Good Deadline Management",
        text: "Your current deadline portfolio appears relatively healthy.",
      });
    }


    // Recommendations

    if (analytics.totalApplications === 0) {
      recommendations.push(
        "Add your target universities to the Application Tracker."
      );
    }

    if (analytics.resumeScore < 80) {
      recommendations.push(
        "Run another resume review and strengthen the weakest sections."
      );
    }

    if (analytics.essayScore < 80) {
      recommendations.push(
        "Review your latest essay and focus on storytelling and personal reflection."
      );
    }

    if (analytics.requirementCompletion < 70) {
      recommendations.push(
        "Complete missing recommendations, essays, resumes, and test requirements."
      );
    }

    if (analytics.deadlineAlerts.length > 0) {
      recommendations.push(
        "Handle the applications with the closest deadlines before starting lower-priority work."
      );
    }

    if (
      analytics.totalApplications > 0 &&
      analytics.submissionRate < 50
    ) {
      recommendations.push(
        "Convert your highest-priority applications from preparation to submission."
      );
    }

    if (!recommendations.length) {
      recommendations.push(
        "Continue refining your strongest applications and maintain your current momentum."
      );
    }


    return {
      strengths: strengths.slice(0, 3),
      priorities: priorities.slice(0, 4),
      recommendations: recommendations.slice(0, 5),
    };
  }, [analytics]);


  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex items-center justify-center">
        <div className="text-center">

          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-3xl mx-auto animate-pulse">
            🎯
          </div>

          <p className="mt-5 text-slate-600 dark:text-slate-400 font-medium">
            Building your admission intelligence...
          </p>

          <p className="mt-2 text-xs text-slate-400">
            Analyzing applications, essays, resume and deadlines
          </p>

        </div>
      </div>
    );
  }


  // ==========================================================
  // ERROR
  // ==========================================================

  if (error || !analytics) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-950">
        <Sidebar />

        <main className="ml-72 min-h-screen p-8 flex items-center justify-center">

          <div className="max-w-lg w-full bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-10 text-center">

            <div className="w-20 h-20 rounded-2xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center text-4xl mx-auto">
              ⚠️
            </div>

            <h1 className="text-3xl font-black text-slate-900 dark:text-white mt-6">
              Analytics Unavailable
            </h1>

            <p className="mt-4 text-slate-600 dark:text-slate-400 leading-7">
              {error ||
                "We couldn't load your admission analytics."}
            </p>

            <button
              onClick={() => loadAnalytics()}
              className="mt-7 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition"
            >
              Try Again
            </button>

          </div>

        </main>
      </div>
    );
  }


  // ==========================================================
  // READINESS LABEL
  // ==========================================================

  const readinessLabel =
    analytics.readiness >= 85
      ? "Exceptional"
      : analytics.readiness >= 70
      ? "Strong"
      : analytics.readiness >= 55
      ? "Developing"
      : analytics.readiness >= 40
      ? "Needs Attention"
      : "Early Stage";


  const readinessMessage =
    analytics.readiness >= 85
      ? "Your application portfolio is in excellent shape. Focus on refinement, consistency, and execution."
      : analytics.readiness >= 70
      ? "You're building a strong application. A few targeted improvements could significantly strengthen your profile."
      : analytics.readiness >= 55
      ? "You have a solid foundation. Focus on the areas below with the largest gaps."
      : analytics.readiness >= 40
      ? "Your application is developing, but several important areas need attention."
      : "You are still early in the process. Use the recommendations below to build your application systematically.";


  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors duration-300">

      <Sidebar />

      <main className="ml-72 min-h-screen p-6 md:p-8">

        <div className="max-w-7xl mx-auto">


          {/* ================================================= */}
          {/* HEADER */}
          {/* ================================================= */}

          <header className="mb-8">

            <div className="flex flex-col xl:flex-row xl:items-end xl:justify-between gap-6">

              <div>

                <div className="flex items-center gap-2 mb-3">

                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />

                  <span className="text-xs font-black uppercase tracking-[0.18em] text-blue-600 dark:text-blue-400">
                    Admission Intelligence
                  </span>

                </div>

                <h1 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white">
                  Admission Analytics
                </h1>

                <p className="mt-3 max-w-3xl text-slate-600 dark:text-slate-400 text-base md:text-lg leading-7">
                  Your application portfolio, readiness score,
                  deadline risk and improvement opportunities —
                  all in one place.
                </p>

              </div>


              <button
                onClick={() => loadAnalytics(true)}
                disabled={refreshing}
                className="self-start xl:self-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-slate-700 dark:text-slate-300 font-bold hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition disabled:opacity-60"
              >
                <span className={refreshing ? "animate-spin" : ""}>
                  ↻
                </span>

                {refreshing
                  ? "Refreshing..."
                  : "Refresh Analytics"}
              </button>

            </div>

          </header>


          {/* ================================================= */}
          {/* HERO */}
          {/* ================================================= */}

          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 shadow-2xl mb-8">

            <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-white/10 blur-3xl" />

            <div className="absolute -bottom-32 -left-32 w-80 h-80 rounded-full bg-purple-400/10 blur-3xl" />

            <div className="relative p-7 md:p-10">

              <div className="grid lg:grid-cols-3 gap-10 items-center">

                <div className="lg:col-span-2">

                  <div className="flex items-center gap-3">

                    <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/10 flex items-center justify-center text-3xl">
                      🚀
                    </div>

                    <div>

                      <p className="text-blue-100 text-sm font-bold">
                        Overall Application Readiness
                      </p>

                      <h2 className="text-3xl md:text-4xl font-black text-white">
                        {readinessLabel}
                      </h2>

                    </div>

                  </div>


                  <p className="mt-6 max-w-2xl text-blue-50 leading-7">
                    {readinessMessage}
                  </p>


                  <div className="mt-7">

                    <div className="flex items-center justify-between mb-2">

                      <span className="text-sm text-blue-100 font-medium">
                        Readiness score
                      </span>

                      <span className="text-sm font-black text-white">
                        {analytics.readiness}/100
                      </span>

                    </div>

                    <div className="h-3 rounded-full bg-white/20 overflow-hidden">

                      <div
                        className="h-full rounded-full bg-white transition-all duration-1000"
                        style={{
                          width: `${analytics.readiness}%`,
                        }}
                      />

                    </div>

                  </div>


                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-7">

                    <MiniHeroStat
                      label="Applications"
                      value={analytics.totalApplications}
                    />

                    <MiniHeroStat
                      label="Submitted"
                      value={analytics.submittedApplications}
                    />

                    <MiniHeroStat
                      label="Requirements"
                      value={`${analytics.requirementCompletion}%`}
                    />

                    <MiniHeroStat
                      label="Deadline Risk"
                      value={`${analytics.averageDeadlineRisk}%`}
                    />

                  </div>

                </div>


                <div className="flex justify-center">

                  <div className="relative w-48 h-48">

                    <div
                      className="absolute inset-0 rounded-full"
                      style={{
                        background: `conic-gradient(
                          white ${analytics.readiness * 3.6}deg,
                          rgba(255,255,255,0.15) 0deg
                        )`,
                      }}
                    />

                    <div className="absolute inset-3 rounded-full bg-indigo-600 flex items-center justify-center">

                      <div className="text-center">

                        <p className="text-6xl font-black text-white">
                          {analytics.readiness}
                        </p>

                        <p className="text-blue-100 font-bold text-sm">
                          OUT OF 100
                        </p>

                      </div>

                    </div>

                  </div>

                </div>

              </div>

            </div>

          </section>


          {/* ================================================= */}
          {/* KPI GRID */}
          {/* ================================================= */}

          <section className="grid sm:grid-cols-2 xl:grid-cols-6 gap-4 mb-8">

            <Kpi
              icon="🎯"
              title="Readiness"
              value={`${analytics.readiness}%`}
              description={readinessLabel}
              iconClass="bg-blue-100 dark:bg-blue-900/30"
              valueClass="text-blue-600 dark:text-blue-400"
            />

            <Kpi
              icon="📄"
              title="Resume"
              value={`${analytics.resumeScore}%`}
              description="Latest analysis"
              iconClass="bg-green-100 dark:bg-green-900/30"
              valueClass="text-green-600 dark:text-green-400"
            />

            <Kpi
              icon="📝"
              title="Essay"
              value={`${analytics.essayScore}%`}
              description="Latest analysis"
              iconClass="bg-purple-100 dark:bg-purple-900/30"
              valueClass="text-purple-600 dark:text-purple-400"
            />

            <Kpi
              icon="🎓"
              title="Applications"
              value={analytics.totalApplications}
              description={`${analytics.inProgressApplications} active`}
              iconClass="bg-orange-100 dark:bg-orange-900/30"
            />

            <Kpi
              icon="📤"
              title="Submission"
              value={`${analytics.submissionRate}%`}
              description={`${analytics.submittedApplications} submitted`}
              iconClass="bg-cyan-100 dark:bg-cyan-900/30"
              valueClass="text-cyan-600 dark:text-cyan-400"
            />

            <Kpi
              icon="⏰"
              title="Urgent"
              value={analytics.deadlineAlerts.length}
              description="Deadline alerts"
              iconClass="bg-red-100 dark:bg-red-900/30"
              valueClass="text-red-600 dark:text-red-400"
            />

          </section>


          {/* ================================================= */}
          {/* MAIN ANALYTICS */}
          {/* ================================================= */}

          <div className="grid xl:grid-cols-3 gap-7 mb-8">


            {/* APPLICATION PORTFOLIO */}

            <section className="xl:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg p-6 md:p-8">

              <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-7">

                <div>

                  <p className="text-xs font-black uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
                    Portfolio
                  </p>

                  <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                    Application Progress
                  </h2>

                  <p className="mt-2 text-slate-500 dark:text-slate-400">
                    How your university portfolio is progressing.
                  </p>

                </div>

                <div className="text-3xl font-black text-blue-600 dark:text-blue-400">
                  {analytics.averageProgress}%
                </div>

              </div>


              <div className="h-5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">

                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 transition-all duration-1000"
                  style={{
                    width: `${analytics.averageProgress}%`,
                  }}
                />

              </div>


              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-7">

                <PortfolioMetric
                  label="Not Started"
                  value={analytics.notStartedApplications}
                  color="slate"
                />

                <PortfolioMetric
                  label="In Progress"
                  value={analytics.inProgressApplications}
                  color="yellow"
                />

                <PortfolioMetric
                  label="Submitted"
                  value={analytics.submittedApplications}
                  color="blue"
                />

                <PortfolioMetric
                  label="Accepted"
                  value={analytics.acceptedApplications}
                  color="green"
                />

              </div>


              <div className="mt-8 space-y-4">

                {analytics.statusBreakdown.map(
                  (item) => {

                    const percentage =
                      analytics.totalApplications === 0
                        ? 0
                        : Math.round(
                            (item.count /
                              analytics.totalApplications) *
                              100
                          );

                    return (
                      <div key={item.status}>

                        <div className="flex justify-between text-sm mb-2">

                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            {item.status}
                          </span>

                          <span className="font-bold text-slate-500 dark:text-slate-400">
                            {item.count}
                          </span>

                        </div>

                        <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">

                          <div
                            className={`h-full rounded-full ${
                              item.status === "Accepted"
                                ? "bg-green-500"
                                : item.status === "Rejected"
                                ? "bg-red-500"
                                : item.status === "Submitted"
                                ? "bg-blue-500"
                                : item.status === "In Progress"
                                ? "bg-yellow-500"
                                : "bg-slate-400"
                            }`}
                            style={{
                              width: `${percentage}%`,
                            }}
                          />

                        </div>

                      </div>
                    );
                  }
                )}

              </div>

            </section>


            {/* REQUIREMENTS */}

            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg p-6 md:p-8">

              <p className="text-xs font-black uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-400">
                Completion
              </p>

              <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                Requirements
              </h2>

              <p className="mt-2 text-slate-500 dark:text-slate-400">
                Core requirements across your portfolio.
              </p>


              <div className="flex justify-center my-7">

                <div className="relative w-36 h-36">

                  <div
                    className="absolute inset-0 rounded-full"
                    style={{
                      background: `conic-gradient(
                        rgb(99 102 241) ${analytics.requirementCompletion * 3.6}deg,
                        rgb(226 232 240) 0deg
                      )`,
                    }}
                  />

                  <div className="absolute inset-3 rounded-full bg-white dark:bg-slate-900 flex items-center justify-center">

                    <div className="text-center">

                      <p className="text-3xl font-black text-slate-900 dark:text-white">
                        {analytics.requirementCompletion}%
                      </p>

                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        complete
                      </p>

                    </div>

                  </div>

                </div>

              </div>


              <div className="space-y-5">

                {analytics.requirementStats.map(
                  (item) => (

                    <div key={item.key}>

                      <div className="flex justify-between items-center mb-2">

                        <div className="flex items-center gap-2">

                          <span>{item.icon}</span>

                          <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                            {item.label}
                          </span>

                        </div>

                        <span className="text-sm font-black text-indigo-600 dark:text-indigo-400">
                          {item.completed}/
                          {analytics.totalApplications}
                        </span>

                      </div>

                      <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">

                        <div
                          className="h-full rounded-full bg-indigo-500 transition-all duration-700"
                          style={{
                            width: `${item.percentage}%`,
                          }}
                        />

                      </div>

                    </div>

                  )
                )}

              </div>

            </section>

          </div>


          {/* ================================================= */}
          {/* DEADLINES */}
          {/* ================================================= */}

          <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg p-6 md:p-8 mb-8">

            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-7">

              <div>

                <div className="flex items-center gap-3">

                  <div className="w-11 h-11 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center text-xl">
                    ⏰
                  </div>

                  <div>

                    <p className="text-xs font-black uppercase tracking-[0.16em] text-red-600 dark:text-red-400">
                      Deadline Intelligence
                    </p>

                    <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                      Upcoming Deadlines
                    </h2>

                  </div>

                </div>

                <p className="mt-3 text-slate-500 dark:text-slate-400">
                  Prioritize the applications that need attention first.
                </p>

              </div>


              <div className={`px-4 py-2 rounded-xl font-bold ${
                analytics.deadlineAlerts.length > 0
                  ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                  : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
              }`}>

                {analytics.deadlineAlerts.length > 0
                  ? `${analytics.deadlineAlerts.length} urgent`
                  : "No urgent deadlines"}

              </div>

            </div>


            {analytics.passedDeadlines.length > 0 && (

              <div className="mb-5 p-4 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/20">

                <div className="flex gap-3">

                  <span className="text-xl">
                    🚨
                  </span>

                  <div>

                    <p className="font-bold text-red-700 dark:text-red-400">
                      {analytics.passedDeadlines.length} deadline
                      {analytics.passedDeadlines.length === 1
                        ? ""
                        : "s"} passed
                    </p>

                    <p className="text-sm text-red-600/80 dark:text-red-400/80 mt-1">
                      Review these applications immediately and update their status if necessary.
                    </p>

                  </div>

                </div>

              </div>

            )}


            {!analytics.upcomingDeadlines.length ? (

              <div className="py-10 text-center rounded-2xl bg-slate-50 dark:bg-slate-800/50">

                <div className="text-4xl">
                  📅
                </div>

                <h3 className="font-bold text-slate-900 dark:text-white mt-3">
                  No upcoming deadlines
                </h3>

                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Add deadlines to your Application Tracker to see them here.
                </p>

              </div>

            ) : (

              <div className="space-y-3">

                {analytics.upcomingDeadlines
                  .slice(0, 5)
                  .map((app) => {

                    const deadline =
                      getDeadlineState(
                        app.deadline
                      );

                    return (

                      <div
                        key={app.id || app.university}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800"
                      >

                        <div className="flex items-center gap-4 min-w-0">

                          <div className="w-11 h-11 rounded-xl bg-white dark:bg-slate-700 flex items-center justify-center text-xl shrink-0">
                            🎓
                          </div>

                          <div className="min-w-0">

                            <p className="font-bold text-slate-900 dark:text-white truncate">
                              {app.university || "University"}
                            </p>

                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                              {formatDate(app.deadline)}
                            </p>

                          </div>

                        </div>


                        <div className="flex items-center gap-3">

                          <span
                            className={`text-xs font-black px-3 py-1.5 rounded-full ${getStatusClass(
                              app.status
                            )}`}
                          >
                            {app.status || "Not Started"}
                          </span>

                          <span
                            className={`text-xs font-black px-3 py-1.5 rounded-full ${getDeadlineClass(
                              deadline
                            )}`}
                          >
                            {deadline.label}
                          </span>

                        </div>

                      </div>

                    );
                  })}

              </div>

            )}

          </section>


          {/* ================================================= */}
          {/* RESUME + ESSAY */}
          {/* ================================================= */}

          <div className="grid lg:grid-cols-2 gap-7 mb-8">


            {/* RESUME */}

            <ScorePanel
              type="resume"
              score={analytics.resumeScore}
              title="Resume Intelligence"
              subtitle="Latest resume analysis"
              summary={
                analytics.latestResume?.summary ||
                "No resume has been analyzed yet. Upload your resume to receive AI-powered feedback."
              }
            />


            {/* ESSAY */}

            <ScorePanel
              type="essay"
              score={analytics.essayScore}
              title="Essay Intelligence"
              subtitle="Latest essay analysis"
              summary={
                analytics.latestEssay?.finalVerdict ||
                "No essay has been reviewed yet. Submit an essay to receive AI-powered feedback."
              }
            />

          </div>


          {/* ================================================= */}
          {/* STRENGTHS + PRIORITIES */}
          {/* ================================================= */}

          <div className="grid lg:grid-cols-2 gap-7 mb-8">


            {/* STRENGTHS */}

            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg p-6 md:p-8">

              <div className="flex items-center gap-3 mb-6">

                <div className="w-11 h-11 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-xl">
                  💪
                </div>

                <div>

                  <p className="text-xs font-black uppercase tracking-[0.16em] text-green-600 dark:text-green-400">
                    Positive Signals
                  </p>

                  <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                    Your Strengths
                  </h2>

                </div>

              </div>


              <div className="space-y-3">

                {insights.strengths.length === 0 ? (

                  <EmptyInsight
                    icon="🌱"
                    text="Your strengths will become clearer as you add more application data."
                  />

                ) : (

                  insights.strengths.map(
                    (item, index) => (

                      <InsightRow
                        key={index}
                        {...item}
                        type="strength"
                      />

                    )
                  )

                )}

              </div>

            </section>


            {/* PRIORITIES */}

            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg p-6 md:p-8">

              <div className="flex items-center gap-3 mb-6">

                <div className="w-11 h-11 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-xl">
                  🎯
                </div>

                <div>

                  <p className="text-xs font-black uppercase tracking-[0.16em] text-orange-600 dark:text-orange-400">
                    Attention Areas
                  </p>

                  <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                    Priority Improvements
                  </h2>

                </div>

              </div>


              <div className="space-y-3">

                {insights.priorities.length === 0 ? (

                  <EmptyInsight
                    icon="✨"
                    text="No major weaknesses detected from your current data."
                  />

                ) : (

                  insights.priorities.map(
                    (item, index) => (

                      <InsightRow
                        key={index}
                        {...item}
                        type="priority"
                      />

                    )
                  )

                )}

              </div>

            </section>

          </div>


          {/* ================================================= */}
          {/* AI ACTION PLAN */}
          {/* ================================================= */}

          <section className="relative overflow-hidden rounded-3xl bg-slate-900 dark:bg-slate-900 border border-slate-800 shadow-2xl p-7 md:p-9 mb-8">

            <div className="absolute -right-20 -top-20 w-64 h-64 rounded-full bg-blue-600/20 blur-3xl" />

            <div className="relative">

              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-8">

                <div className="flex items-center gap-4">

                  <div className="w-13 h-13 px-4 py-3 rounded-2xl bg-blue-600 text-white text-2xl flex items-center justify-center">
                    🤖
                  </div>

                  <div>

                    <p className="text-xs font-black uppercase tracking-[0.16em] text-blue-400">
                      EduBridgeAI Intelligence
                    </p>

                    <h2 className="text-2xl md:text-3xl font-black text-white mt-1">
                      Your Recommended Next Moves
                    </h2>

                  </div>

                </div>

                <span className="px-4 py-2 rounded-full bg-white/10 text-blue-200 text-xs font-bold">
                  Based on your current profile
                </span>

              </div>


              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">

                {insights.recommendations.map(
                  (recommendation, index) => (

                    <div
                      key={index}
                      className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition"
                    >

                      <div className="flex items-start gap-3">

                        <span className="w-8 h-8 rounded-lg bg-blue-600/30 text-blue-300 flex items-center justify-center font-black shrink-0">
                          {index + 1}
                        </span>

                        <p className="text-sm text-slate-300 leading-6">
                          {recommendation}
                        </p>

                      </div>

                    </div>

                  )
                )}

              </div>

            </div>

          </section>


          {/* ================================================= */}
          {/* FOOTER */}
          {/* ================================================= */}

          <footer className="text-center py-5">

            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              EduBridgeAI • Turning application data into smarter decisions.
            </p>

          </footer>

        </div>

      </main>

    </div>
  );
}


// ============================================================
// COMPONENTS
// ============================================================

function MiniHeroStat({ label, value }) {
  return (
    <div className="rounded-xl bg-white/10 border border-white/10 px-4 py-3">

      <p className="text-xs text-blue-100 uppercase tracking-wide">
        {label}
      </p>

      <p className="text-xl font-black text-white mt-1">
        {value}
      </p>

    </div>
  );
}


function Kpi({
  icon,
  title,
  value,
  description,
  iconClass = "bg-slate-100 dark:bg-slate-800",
  valueClass = "text-slate-900 dark:text-white",
}) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-md p-5 hover:-translate-y-1 hover:shadow-xl transition-all">

      <div className="flex items-center justify-between">

        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl ${iconClass}`}
        >
          {icon}
        </div>

        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
          Metric
        </span>

      </div>

      <p
        className={`mt-5 text-3xl font-black ${valueClass}`}
      >
        {value}
      </p>

      <p className="mt-1 text-sm font-semibold text-slate-700 dark:text-slate-300">
        {title}
      </p>

      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        {description}
      </p>

    </div>
  );
}


function PortfolioMetric({
  label,
  value,
  color,
}) {
  const classes = {
    slate:
      "bg-slate-50 dark:bg-slate-800/70 text-slate-900 dark:text-white",
    yellow:
      "bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400",
    blue:
      "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400",
    green:
      "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400",
  };

  return (
    <div
      className={`rounded-xl p-4 ${classes[color]}`}
    >

      <p className="text-xs font-bold uppercase tracking-wide opacity-70">
        {label}
      </p>

      <p className="text-3xl font-black mt-2">
        {value}
      </p>

    </div>
  );
}


function ScorePanel({
  type,
  score,
  title,
  subtitle,
  summary,
}) {
  const isResume = type === "resume";

  const color = isResume
    ? "green"
    : "purple";

  const percentage = clamp(score);

  return (
    <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg p-6 md:p-8">

      <div className="flex items-center gap-4 mb-6">

        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${
            isResume
              ? "bg-green-100 dark:bg-green-900/30"
              : "bg-purple-100 dark:bg-purple-900/30"
          }`}
        >
          {isResume ? "📄" : "📝"}
        </div>

        <div>

          <h2 className="text-2xl font-black text-slate-900 dark:text-white">
            {title}
          </h2>

          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {subtitle}
          </p>

        </div>

      </div>


      <div
        className={`rounded-2xl p-5 ${
          isResume
            ? "bg-green-50 dark:bg-green-900/10"
            : "bg-purple-50 dark:bg-purple-900/10"
        }`}
      >

        <div className="flex items-center justify-between mb-4">

          <span className="font-bold text-slate-700 dark:text-slate-300">
            Score
          </span>

          <span
            className={`text-3xl font-black ${
              isResume
                ? "text-green-600 dark:text-green-400"
                : "text-purple-600 dark:text-purple-400"
            }`}
          >
            {score}
            <span className="text-sm font-bold opacity-60">
              /100
            </span>
          </span>

        </div>


        <div className="h-3 rounded-full bg-white/80 dark:bg-slate-800 overflow-hidden">

          <div
            className={`h-full rounded-full ${
              isResume
                ? "bg-green-500"
                : "bg-purple-500"
            } transition-all duration-700`}
            style={{
              width: `${percentage}%`,
            }}
          />

        </div>

      </div>


      <p className="mt-6 text-slate-600 dark:text-slate-400 leading-7">
        {summary}
      </p>

    </section>
  );
}


function InsightRow({
  icon,
  title,
  text,
  type,
}) {
  const strength = type === "strength";

  return (
    <div
      className={`p-4 rounded-xl border ${
        strength
          ? "bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-900/40"
          : "bg-orange-50 dark:bg-orange-900/10 border-orange-200 dark:border-orange-900/40"
      }`}
    >

      <div className="flex gap-3">

        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
            strength
              ? "bg-green-100 dark:bg-green-900/30"
              : "bg-orange-100 dark:bg-orange-900/30"
          }`}
        >
          {icon}
        </div>

        <div>

          <h3 className="font-bold text-slate-900 dark:text-white">
            {title}
          </h3>

          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-6">
            {text}
          </p>

        </div>

      </div>

    </div>
  );
}


function EmptyInsight({
  icon,
  text,
}) {
  return (
    <div className="py-8 text-center rounded-xl bg-slate-50 dark:bg-slate-800/50">

      <div className="text-3xl">
        {icon}
      </div>

      <p className="mt-3 text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-6">
        {text}
      </p>

    </div>
  );
}