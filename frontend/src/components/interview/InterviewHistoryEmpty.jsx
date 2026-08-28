import { Link } from "react-router-dom";

const features = [
  {
    icon: "🎤",
    title: "Realistic practice",
    description: "Simulate university-style admission interviews.",
  },
  {
    icon: "🤖",
    title: "AI coaching",
    description: "Get detailed feedback after every response.",
  },
  {
    icon: "📈",
    title: "Track progress",
    description: "Monitor how your interview performance improves.",
  },
];

export default function InterviewHistoryEmpty() {
  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-xl shadow-slate-200/40 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20">
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="absolute right-20 top-20 h-2 w-2 rounded-full bg-blue-400/50" />
        <div className="absolute right-32 top-32 h-1.5 w-1.5 rounded-full bg-indigo-400/50" />
        <div className="absolute bottom-24 left-24 h-2 w-2 rounded-full bg-violet-400/40" />
      </div>

      {/* Hero */}
      <div className="relative px-6 py-16 text-center sm:px-10 lg:px-16 lg:py-20">
        {/* Icon */}
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-[2rem] bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-5xl shadow-xl shadow-blue-600/20 transition-transform duration-500 hover:scale-105">
          🎤
        </div>

        {/* Eyebrow */}
        <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-blue-700 dark:border-blue-900/40 dark:bg-blue-950/30 dark:text-blue-400">
          <span className="h-2 w-2 animate-pulse rounded-full bg-blue-500" />
          Interview Practice
        </div>

        {/* Heading */}
        <h2 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
          Your interview journey
          <span className="block bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">
            starts here.
          </span>
        </h2>

        {/* Description */}
        <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-500 dark:text-slate-400 sm:text-lg">
          You haven't completed an AI interview session yet. Practice realistic
          university interviews, receive personalized coaching, and build the
          confidence you need before your actual admissions interview.
        </p>

        {/* CTA */}
        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to="/interview-coach"
            className="group inline-flex items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-8 py-4 text-sm font-bold text-white shadow-xl shadow-blue-600/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-600/30"
          >
            <span className="text-lg">🎤</span>

            <span>Start Your First Interview</span>

            <span className="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </Link>
        </div>

        <p className="mt-4 text-xs font-medium text-slate-400 dark:text-slate-500">
          Practice • Get feedback • Improve • Repeat
        </p>
      </div>

      {/* Feature strip */}
      <div className="border-t border-slate-200 bg-slate-50/80 px-6 py-8 dark:border-slate-800 dark:bg-slate-950/40 sm:px-10 lg:px-16">
        <div className="grid gap-4 md:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-900"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-blue-50 text-xl transition-transform duration-300 group-hover:scale-110 dark:bg-blue-950/30">
                  {feature.icon}
                </div>

                <div className="min-w-0">
                  <h3 className="font-bold text-slate-900 dark:text-white">
                    {feature.title}
                  </h3>

                  <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
                    {feature.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom trust line */}
      <div className="border-t border-slate-200 px-6 py-5 text-center dark:border-slate-800">
        <p className="text-xs font-medium text-slate-400 dark:text-slate-500">
          Powered by EduBridgeAI • AI-powered university interview preparation
        </p>
      </div>
    </section>
  );
}