import { useEffect, useState } from "react";
import { auth } from "../firebase";

import { getDashboardData } from "../services/dashboardService";
import { getAnalytics } from "../services/analyticsService";

import Sidebar from "../components/sidebar/Sidebar";

// Dashboard Components
import DashboardHeader from "../components/dashboard/DashboardHeader";
import DashboardHero from "../components/dashboard/DashboardHero";
import DashboardAITools from "../components/dashboard/DashboardAITools";
import DashboardQuickActions from "../components/dashboard/DashboardQuickActions";
import DashboardStatistics from "../components/dashboard/DashboardStatistics";
import DashboardCharts from "../components/dashboard/DashboardCharts";
import DashboardProgress from "../components/dashboard/DashboardProgress";
import DashboardRecommendations from "../components/dashboard/DashboardRecommendations";
import DashboardApplications from "../components/dashboard/DashboardApplications";
import DashboardRecentActivity from "../components/dashboard/DashboardRecentActivity";
import DashboardFooter from "../components/dashboard/DashboardFooter";

export default function Dashboard() {
  const [loading, setLoading] = useState(true);

  const [dashboard, setDashboard] = useState(null);

  const [analytics, setAnalytics] = useState({
    essays: [],
    resumes: [],
    interviews: [],
    applications: [],
  });

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    if (!auth.currentUser) return;

    try {
      const dashboardData = await getDashboardData(auth.currentUser.uid);
      const analyticsData = await getAnalytics(auth.currentUser.uid);

      setDashboard(dashboardData);
      setAnalytics(analyticsData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-950">
        <div className="animate-spin rounded-full h-20 w-20 border-b-4 border-blue-600" />
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-950">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-red-600">
            Unable to load dashboard
          </h1>

          <p className="mt-4 text-slate-600 dark:text-slate-400">
            Firestore data could not be loaded.
          </p>
        </div>
      </div>
    );
  }

  const admissionScore = Math.min(
    100,
    Math.round(
      (
        dashboard.totalEssays * 8 +
        dashboard.totalResumeReviews * 10 +
        dashboard.submittedApplications * 7 +
        ((Number(dashboard.profile?.sat) || 1000) / 20)
      ) / 2
    )
  );

  return (
    <>
      <Sidebar />

      <div className="ml-72 min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors duration-300 p-6 sm:p-8">
        <div className="max-w-7xl mx-auto space-y-8">

          {/* Header */}
          <DashboardHeader profile={dashboard.profile} />

          {/* Hero */}
          <DashboardHero
            profile={dashboard.profile}
            totalApplications={dashboard.totalApplications}
          />

          {/* AI Tools */}
          <DashboardAITools />

          {/* Quick Actions */}
          <DashboardQuickActions />

          {/* Statistics */}
          <DashboardStatistics dashboard={dashboard} />

          {/* Charts */}
          <DashboardCharts
            analytics={analytics}
            dashboard={dashboard}
            admissionScore={admissionScore}
          />

          {/* Progress */}
          <DashboardProgress dashboard={dashboard} />

          {/* Recommendations */}
          <DashboardRecommendations dashboard={dashboard} />

          {/* Applications */}
          <DashboardApplications
            applications={dashboard.applications}
          />

          {/* Recent Activity */}
          <DashboardRecentActivity dashboard={dashboard} />

          {/* Footer */}
          <DashboardFooter />

        </div>
      </div>
    </>
  );
}