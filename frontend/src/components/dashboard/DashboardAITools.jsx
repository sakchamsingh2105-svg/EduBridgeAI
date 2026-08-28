import FeatureCard from "../ui/FeatureCard";

export default function DashboardAITools() {
  const tools = [
    {
      icon: "👤",
      title: "Profile",
      description:
        "Update your academic profile, SAT score, dream universities and preferences.",
      link: "/profile",
      color: "from-sky-500 to-blue-600",
    },

    {
      icon: "🤖",
      title: "AI Assistant",
      description:
        "Ask questions about admissions, essays, scholarships and universities.",
      link: "/chat",
      color: "from-blue-500 to-indigo-600",
    },

    {
      icon: "📄",
      title: "Resume Analyzer",
      description:
        "Receive ATS analysis and AI suggestions to strengthen your resume.",
      link: "/resume",
      color: "from-green-500 to-emerald-600",
    },

    {
      icon: "📂",
      title: "Resume History",
      description:
        "View every resume review you've completed.",
      link: "/history",
      color: "from-purple-500 to-violet-600",
    },

    {
      icon: "📝",
      title: "Essay Reviewer",
      description:
        "Improve your Common App essays using AI.",
      link: "/essay-reviewer",
      color: "from-orange-500 to-red-500",
    },

    {
      icon: "📜",
      title: "Essay History",
      description:
        "Read all previously reviewed essays.",
      link: "/essay-history",
      color: "from-yellow-500 to-amber-600",
    },

    {
      icon: "🎓",
      title: "College Recommendation",
      description:
        "Discover universities matching your profile.",
      link: "/college-recommendation",
      color: "from-cyan-500 to-blue-600",
    },

    {
      icon: "💰",
      title: "Scholarship Finder",
      description:
        "Find scholarships tailored specifically for you.",
      link: "/scholarships",
      color: "from-pink-500 to-rose-600",
    },

    {
      icon: "🎯",
      title: "AI Admission Action Plan",
      description:
        "Create a personalized roadmap to improve your college admission chances.",
      link: "/action-plan",
      color: "from-emerald-500 to-green-600",
    },

    {
      icon: "🗺️",
      title: "Action Plan History",
      description:
        "View your previous AI admission roadmaps.",
      link: "/action-plan-history",
      color: "from-teal-500 to-cyan-600",
    },

    {
      icon: "🏛",
      title: "University Compare",
      description:
        "Compare universities side-by-side before applying.",
      link: "/university-compare",
      color: "from-violet-500 to-indigo-600",
    },

    {
      icon: "📚",
      title: "Comparison History",
      description:
        "View all previous university comparisons.",
      link: "/university-comparison-history",
      color: "from-indigo-500 to-blue-700",
    },

    {
      icon: "🎤",
      title: "AI Interview Coach",
      description:
        "Practice realistic university interviews with AI using text or voice-based interview simulation.",
      link: "/interview-coach",
      color: "from-red-500 to-pink-600",
    },

    {
      icon: "🎯",
      title: "Admission Predictor",
      description:
        "Estimate your admission chances at top universities.",
      link: "/admission-predictor",
      color: "from-indigo-500 to-purple-600",
    },
  ];

  return (
    <section className="mb-14">

      {/* Header */}
      <div className="flex justify-between items-center mb-8">

        <div>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
            🚀 AI Tools
          </h2>

          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Everything you need for your admission journey.
          </p>
        </div>

      </div>

      {/* Tools */}
      <div className="grid gap-7 md:grid-cols-2 xl:grid-cols-3">

        {tools.map((tool) => (
          <FeatureCard
            key={tool.title}
            {...tool}
          />
        ))}

      </div>

    </section>
  );
}