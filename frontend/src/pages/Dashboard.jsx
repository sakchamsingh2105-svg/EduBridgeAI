import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { auth } from "../firebase";
import { getDashboardData } from "../services/dashboardService";
import { getAnalytics } from "../services/analyticsService";

import EssayTrendChart from "../components/charts/EssayTrendChart";
import ResumeTrendChart from "../components/charts/ResumeTrendChart";
import ApplicationTrendChart from "../components/charts/ApplicationTrendChart";
import InterviewTrendChart from "../components/charts/InterviewTrendChart";
import AdmissionScoreChart from "../components/charts/AdmissionScoreChart";
import WeeklyActivityChart from "../components/charts/WeeklyActivityChart";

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
      const data = await getDashboardData(auth.currentUser.uid);
      const analyticsData = await getAnalytics(auth.currentUser.uid);

setAnalytics(analyticsData);
      setDashboard(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-3xl font-bold">
          Loading Dashboard...
        </h1>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-8">

      <div className="max-w-7xl mx-auto">

        {/* Header */}

        <h1 className="text-5xl font-bold">
          Welcome back, {dashboard.profile?.fullName || "Student"} 👋
        </h1>

        <p className="text-gray-600 mt-2 mb-10 text-lg">
          Here's your admission progress today.
        </p>
        <div className="grid md:grid-cols-4 gap-5 mb-10">

  <Link
    to="/essay-reviewer"
    className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition"
  >
    <div className="text-4xl">📝</div>
    <h3 className="font-bold text-xl mt-4">
      Review Essay
    </h3>
    <p className="text-gray-500 mt-2">
      Improve your Common App essay.
    </p>
  </Link>

  <Link
    to="/resume"
    className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition"
  >
    <div className="text-4xl">📄</div>
    <h3 className="font-bold text-xl mt-4">
      Analyze Resume
    </h3>
    <p className="text-gray-500 mt-2">
      ATS & AI resume review.
    </p>
  </Link>

  <Link
    to="/college-recommendation"
    className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition"
  >
    <div className="text-4xl">🎓</div>
    <h3 className="font-bold text-xl mt-4">
      Recommend Colleges
    </h3>
    <p className="text-gray-500 mt-2">
      Get personalized university suggestions.
    </p>
  </Link>

  <Link
    to="/application-tracker"
    className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition"
  >
    <div className="text-4xl">📋</div>
    <h3 className="font-bold text-xl mt-4">
      Applications
    </h3>
    <p className="text-gray-500 mt-2">
      Track all college applications.
    </p>
  </Link>

</div>

<div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl text-white p-10 mb-10 shadow-xl">

  <h2 className="text-4xl font-bold">
    🎯 Your Admission Journey
  </h2>

  <p className="mt-3 text-blue-100 text-lg">
    Track your overall progress toward your dream university.
  </p>

  <div className="grid md:grid-cols-4 gap-8 mt-10">

    <div>
      <h3 className="text-blue-200">Target</h3>
      <p className="text-2xl font-bold mt-2">
        {dashboard.profile?.dreamUniversity || "Not Set"}
      </p>
    </div>

    <div>
      <h3 className="text-blue-200">Major</h3>
      <p className="text-2xl font-bold mt-2">
        {dashboard.profile?.major || "Not Set"}
      </p>
    </div>

    <div>
      <h3 className="text-blue-200">SAT</h3>
      <p className="text-2xl font-bold mt-2">
        {dashboard.profile?.sat || "N/A"}
      </p>
    </div>

    <div>
      <h3 className="text-blue-200">Applications</h3>
      <p className="text-2xl font-bold mt-2">
        {dashboard.totalApplications}
      </p>
    </div>

  </div>

</div>

{/* AI Tools */}

<div className="mb-12">

  <h2 className="text-3xl font-bold mb-6">
    🚀 AI Tools
  </h2>

  <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-6">

  <FeatureCard
    icon="🤖"
    title="AI Assistant"
    description="Chat with your AI admission mentor."
    link="/chat"
    color="from-blue-500 to-indigo-600"
  />

  <FeatureCard
    icon="📄"
    title="Resume Analyzer"
    description="Upload your resume for an ATS and AI review."
    link="/resume"
    color="from-green-500 to-emerald-600"
  />

  <FeatureCard
    icon="📂"
    title="Resume History"
    description="View every resume you've analyzed."
    link="/history"
    color="from-purple-500 to-violet-600"
  />

  <FeatureCard
    icon="📝"
    title="Essay Reviewer"
    description="Get AI feedback on your essays."
    link="/essay-reviewer"
    color="from-orange-500 to-red-500"
  />
  <FeatureCard
  icon="📜"
  title="Essay History"
  description="View all previously reviewed essays."
  link="/essay-history"
  color="from-amber-500 to-yellow-600"
/>

  <FeatureCard
    icon="🎓"
    title="College Recommendations"
    description="Discover universities that match your profile."
    link="/college-recommendation"
    color="from-cyan-500 to-blue-600"
  />

  <FeatureCard
    icon="💰"
    title="Scholarship Finder"
    description="Find scholarships tailored to your profile."
    link="/scholarships"
    color="from-pink-500 to-rose-600"
  />

 <FeatureCard
  icon="🏛"
  title="University Compare"
  description="Compare universities side by side."
  link="/university-compare"
  color="from-violet-500 to-indigo-600"
/>

<FeatureCard
  icon="📚"
  title="Comparison History"
  description="View all your previous university comparisons."
  link="/university-comparison-history"
  color="from-indigo-500 to-blue-600"
/>


  <FeatureCard
    icon="🎤"
    title="AI Interview Coach"
    description="Practice realistic college admission interviews with AI."
    link="/interview-coach"
    color="from-red-500 to-pink-600"
  />

    <FeatureCard
    icon="🎯"
    title="Admission Predictor"
    description="Estimate your admission chances using AI."
    link="/admission-predictor"
    color="from-indigo-500 to-purple-600"
  />

</div>   {/* closes grid */}

</div>   {/* closes AI Tools section */}

{/* Quick Actions */}

<div className="mb-12">

  <h2 className="text-3xl font-bold mb-6">
    ⚡ Quick Actions
  </h2>

  <div className="grid md:grid-cols-4 gap-6">

    <Link
      to="/essay-reviewer"
      className="bg-blue-600 text-white rounded-2xl p-6 hover:bg-blue-700 transition"
    >
      <div className="text-4xl">📝</div>

      <h3 className="text-xl font-bold mt-4">
        Review Essay
      </h3>

      <p className="mt-2 text-blue-100">
        Upload a new Common App essay.
      </p>
    </Link>

    <Link
      to="/resume"
      className="bg-green-600 text-white rounded-2xl p-6 hover:bg-green-700 transition"
    >
      <div className="text-4xl">📄</div>

      <h3 className="text-xl font-bold mt-4">
        Analyze Resume
      </h3>

      <p className="mt-2 text-green-100">
        Improve ATS score instantly.
      </p>
    </Link>

    <Link
      to="/college-recommendation"
      className="bg-purple-600 text-white rounded-2xl p-6 hover:bg-purple-700 transition"
    >
      <div className="text-4xl">🎓</div>

      <h3 className="text-xl font-bold mt-4">
        Find Colleges
      </h3>

      <p className="mt-2 text-purple-100">
        Generate AI university matches.
      </p>
    </Link>

    <Link
      to="/scholarships"
      className="bg-pink-600 text-white rounded-2xl p-6 hover:bg-pink-700 transition"
    >
      <div className="text-4xl">💰</div>

      <h3 className="text-xl font-bold mt-4">
        Find Scholarships
      </h3>

      <p className="mt-2 text-pink-100">
        Discover scholarships for you.
      </p>
    </Link>

  </div>

</div>

{/* Statistics */}

        <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-8">

          <StatCard
            title="Applications"
            value={dashboard.totalApplications}
            color="blue"
          />

          <StatCard
            title="Submitted"
            value={dashboard.submittedApplications}
            color="green"
          />

          <StatCard
            title="Accepted"
            value={dashboard.acceptedApplications}
            color="emerald"
          />

          <StatCard
            title="Pending"
            value={dashboard.pendingApplications}
            color="orange"
          />

          <StatCard
            title="Essay Reviews"
            value={dashboard.totalEssays}
            color="purple"
          />

          <StatCard
            title="Resume Reviews"
            value={dashboard.totalResumeReviews}
            color="pink"
          />

          <StatCard
  title="Interviews"
  value={dashboard.totalInterviews}
  color="red"
/>

<StatCard
  title="Comparisons"
  value={dashboard.totalComparisons}
  color="indigo"
/>

<StatCard
  title="Saved Colleges"
  value={dashboard.totalSavedUniversities}
  color="cyan"
/>

        </div>
        {/* Essay Progress */}
        <div className="mt-12 bg-white rounded-3xl shadow-xl p-8">

  <h2 className="text-3xl font-bold mb-8">
    📄 Resume Improvement
  </h2>

  <ResumeTrendChart resumes={analytics.resumes} />

</div>

<div className="mt-12 bg-white rounded-3xl shadow-xl p-8">

  <h2 className="text-3xl font-bold mb-8">
    📈 Essay Review Progress
  </h2>

  <EssayTrendChart essays={analytics.essays} />

</div>
{/* Analytics Dashboard */}

<div className="mt-12 grid lg:grid-cols-2 gap-8">

  <div className="bg-white rounded-3xl shadow-xl p-8">
    <h2 className="text-2xl font-bold mb-6">
      📄 Resume Improvement
    </h2>

    <ResumeTrendChart
      resumes={analytics.resumes}
    />
  </div>

  <div className="bg-white rounded-3xl shadow-xl p-8">
    <h2 className="text-2xl font-bold mb-6">
      📚 Application Status
    </h2>

    <ApplicationTrendChart
      applications={dashboard.applications}
    />
  </div>

  <div className="bg-white rounded-3xl shadow-xl p-8">
    <h2 className="text-2xl font-bold mb-6">
      🎤 Interview Performance
    </h2>

    <InterviewTrendChart
      interviews={analytics.interviews}
    />
  </div>

  <div className="bg-white rounded-3xl shadow-xl p-8">
    <h2 className="text-2xl font-bold mb-6">
      🎯 Admission Readiness
    </h2>

    <AdmissionScoreChart
      score={Math.min(
        100,
        Math.round(
          (
            dashboard.totalEssays * 8 +
            dashboard.totalResumeReviews * 10 +
            dashboard.submittedApplications * 7 +
            ((Number(dashboard.profile?.sat) || 1000) / 20)
          ) / 2
        )
      )}
    />
  </div>

</div>

{/* AI Admission Score */}

<div className="mt-10 bg-white rounded-3xl shadow-xl p-8">

  <div className="flex justify-between items-center">

    <div>

      <h2 className="text-3xl font-bold">
        🎯 AI Admission Score
      </h2>

      <p className="text-gray-500 mt-2">
        Estimated readiness for top universities
      </p>

    </div>

    <div className="text-right">

      <h1 className="text-6xl font-bold text-blue-600">

        {Math.min(
          100,
          Math.round(
            (
              (dashboard.totalEssays * 8) +
              (dashboard.totalResumeReviews * 10) +
              (dashboard.submittedApplications * 7) +
              ((Number(dashboard.profile?.sat) || 1000) / 20)
            ) / 2
          )
        )}

      </h1>

      <p className="text-gray-500">
        /100
      </p>

    </div>

  </div>

  <div className="w-full bg-gray-200 rounded-full h-5 mt-8">

    <div
      className="bg-gradient-to-r from-blue-500 to-indigo-600 h-5 rounded-full transition-all duration-700"
      style={{
        width: `${Math.min(
          100,
          Math.round(
            (
              (dashboard.totalEssays * 8) +
              (dashboard.totalResumeReviews * 10) +
              (dashboard.submittedApplications * 7) +
              ((Number(dashboard.profile?.sat) || 1000) / 20)
            ) / 2
          )
        )}%`,
      }}
    />

  </div>

  <p className="text-gray-600 mt-4">

    Keep improving your essays, resume, SAT score and application quality to increase this score.

  </p>

</div>

{/* Progress Overview */}

<div className="mt-10 grid lg:grid-cols-4 gap-6">

  <ProgressCard
    title="Essays"
    current={dashboard.totalEssays}
    target={10}
    color="bg-purple-600"
  />

  <ProgressCard
    title="Resume Reviews"
    current={dashboard.totalResumeReviews}
    target={5}
    color="bg-pink-600"
  />

  <ProgressCard
    title="Applications"
    current={dashboard.totalApplications}
    target={15}
    color="bg-blue-600"
  />

  <ProgressCard
    title="Submitted"
    current={dashboard.submittedApplications}
    target={10}
    color="bg-green-600"
  />

</div>

        {/* AI Recommendations + Recent Applications */}

        <div className="mt-12 grid lg:grid-cols-2 gap-8">

          {/* AI Recommendations */}

          <div className="bg-white rounded-2xl shadow-lg p-8">

            <h2 className="text-3xl font-bold mb-6">
              🤖 AI Daily Recommendations
            </h2>

            <div className="space-y-4">

              {dashboard.totalEssays < 3 && (
                <RecommendationCard
                  text="Write more college essays to strengthen your application."
                />
              )}

              {dashboard.totalResumeReviews < 2 && (
                <RecommendationCard
                  text="Upload your resume for another AI review."
                />
              )}

              {dashboard.pendingApplications > 0 && (
                <RecommendationCard
                  text={`You have ${dashboard.pendingApplications} applications that still need attention.`}
                />
              )}

              {(Number(dashboard.profile?.sat) || 0) < 1500 && (
                <RecommendationCard
                  text="Improve your SAT score for stronger Ivy League competitiveness."
                />
              )}

              {dashboard.totalApplications < 8 && (
                <RecommendationCard
                  text="Consider applying to more universities to increase your admission chances."
                />
              )}

            </div>

          </div>

          {/* Recent Applications */}

          <div className="bg-white rounded-2xl shadow-lg p-8">

            <h2 className="text-3xl font-bold mb-6">
              📚 Recent Applications
            </h2>

            {dashboard.applications.length === 0 ? (

              <p className="text-gray-500">
                No applications added yet.
              </p>

            ) : (

              <div className="space-y-4">

                {dashboard.applications
                  .slice(0, 5)
                  .map((app) => (

                    <div
                      key={app.id}
                      className="flex justify-between items-center border-b pb-3"
                    >

                      <div>

                        <h3 className="font-bold">
                          {app.university}
                        </h3>

                        <p className="text-gray-500">
                          {app.country}
                        </p>

                      </div>

                      <span className="font-semibold text-blue-600">
                        {app.status}
                      </span>

                    </div>

                  ))}

              </div>

            )}

          </div>

        </div>

{/* Recent Activity */}

<div className="mt-10 bg-white rounded-3xl shadow-xl p-8">

  <h2 className="text-3xl font-bold mb-8">

    📅 Recent Activity

  </h2>

  <div className="space-y-6">

    <ActivityItem
      icon="📝"
      title={`${dashboard.totalEssays} Essay Reviews Completed`}
      subtitle="AI Essay Reviewer"
    />

    <ActivityItem
      icon="📄"
      title={`${dashboard.totalResumeReviews} Resume Reviews`}
      subtitle="Resume Analyzer"
    />

    <ActivityItem
      icon="🎓"
      title={`${dashboard.totalApplications} Universities Added`}
      subtitle="Application Tracker"
    />

    <ActivityItem
      icon="🚀"
      title={`${dashboard.submittedApplications} Applications Submitted`}
      subtitle="Admission Progress"
    />

  </div>

</div>

{/* Weekly Activity */}

<div className="mt-12 bg-white rounded-3xl shadow-xl p-8">

  <h2 className="text-3xl font-bold mb-8">
    📅 Weekly Activity
  </h2>

  <WeeklyActivityChart
    essays={analytics.essays}
    resumes={analytics.resumes}
    interviews={analytics.interviews}
    applications={dashboard.applications}
  />

</div>
                {/* Upcoming Deadlines */}

        <div className="mt-12 bg-white rounded-2xl shadow-lg p-8">

          <h2 className="text-3xl font-bold mb-6">
            ⏰ Upcoming Deadlines
          </h2>

          {dashboard.applications.filter(app => app.deadline).length === 0 ? (

            <p className="text-gray-500">
              No deadlines available.
            </p>

          ) : (

            <div className="space-y-5">

              {dashboard.applications
                .filter(app => app.deadline)
                .sort(
                  (a, b) =>
                    new Date(a.deadline) - new Date(b.deadline)
                )
                .slice(0, 5)
                .map((app) => {

                  const daysLeft = Math.ceil(
                    (new Date(app.deadline) - new Date()) /
                    (1000 * 60 * 60 * 24)
                  );

                  return (

                    <div
                      key={app.id}
                      className="flex justify-between items-center border-b pb-4"
                    >

                      <div>

                        <h3 className="font-bold">
                          {app.university}
                        </h3>

                        <p className="text-gray-500">
                          {app.deadline}
                        </p>

                      </div>

                      {daysLeft > 0 ? (

                        <span className="text-red-600 font-bold">
                          {daysLeft} days left
                        </span>

                      ) : (

                        <span className="text-green-600 font-bold">
                          Deadline Passed
                        </span>

                      )}

                    </div>

                  );

                })}

            </div>

          )}

        </div>

      </div>

    </div>

  );

}

function StatCard({ title, value, color }) {

 const colors = {
  blue: "bg-blue-600",
  green: "bg-green-600",
  emerald: "bg-emerald-600",
  orange: "bg-orange-500",
  purple: "bg-purple-600",
  pink: "bg-pink-600",
  red: "bg-red-600",
  indigo: "bg-indigo-600",
  cyan: "bg-cyan-600",
};

  return (

    <div className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition">

      <div
        className={`w-12 h-12 rounded-xl ${colors[color]} mb-6`}
      />

      <h2 className="text-gray-500 text-lg">
        {title}
      </h2>

      <h1 className="text-5xl font-bold mt-3">
        {value}
      </h1>

    </div>

  );

}

function RecommendationCard({ text }) {

  return (

    <div className="flex items-start gap-4 bg-blue-50 border border-blue-200 rounded-xl p-4">

      <div className="text-2xl">
        💡
      </div>

      <p className="text-gray-700">
        {text}
      </p>

    </div>

  );

}
function ProgressCard({ title, current, target, color }) {

  const percent = Math.min(
    100,
    Math.round((current / target) * 100)
  );

  return (

    <div className="bg-white rounded-2xl shadow-lg p-6">

      <h3 className="font-bold text-xl">

        {title}

      </h3>

      <p className="text-gray-500 mt-2">

        {current} / {target}

      </p>

      <div className="w-full bg-gray-200 rounded-full h-4 mt-5">

        <div
          className={`${color} h-4 rounded-full transition-all duration-700`}
          style={{ width: `${percent}%` }}
        />

      </div>

      <p className="mt-4 font-bold">

        {percent}% Complete

      </p>

    </div>

  );

}
function ActivityItem({ icon, title, subtitle }) {

  return (

    <div className="flex items-center gap-5 border-b pb-5">

      <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center text-2xl">

        {icon}

      </div>

      <div>

        <h3 className="font-bold text-lg">

          {title}

        </h3>

        <p className="text-gray-500">

          {subtitle}

        </p>

      </div>

    </div>

  );

}
function FeatureCard({
  icon,
  title,
  description,
  link,
  color,
}) {
  return (
    <Link
      to={link}
      className="group"
    >
      <div className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden">

        <div className={`h-2 bg-gradient-to-r ${color}`} />

        <div className="p-6">

          <div className="text-5xl">
            {icon}
          </div>

          <h3 className="text-2xl font-bold mt-5">
            {title}
          </h3>

          <p className="text-gray-600 mt-3 min-h-[60px]">
            {description}
          </p>

          <div className="mt-6 inline-flex items-center gap-2 text-blue-600 font-semibold group-hover:translate-x-1 transition-transform">
            Open →
          </div>

        </div>

      </div>
      
    </Link>
  );
}