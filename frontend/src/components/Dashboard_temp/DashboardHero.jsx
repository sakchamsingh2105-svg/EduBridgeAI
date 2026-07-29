export default function DashboardHero({ profile, totalApplications }) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-700 p-10 text-white shadow-2xl">

      {/* Decorative Background */}
      <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
      <div className="absolute -left-16 -bottom-16 h-56 w-56 rounded-full bg-cyan-400/20 blur-3xl" />

      <div className="relative">

        <h2 className="text-4xl font-bold">
          🎯 Your Admission Journey
        </h2>

        <p className="mt-3 text-blue-100 text-lg max-w-2xl">
          Track your academic progress, applications, and AI-powered insights
          as you work toward your dream university.
        </p>

        <div className="grid gap-6 md:grid-cols-4 mt-10">

          <HeroCard
            title="Dream University"
            value={profile?.dreamUniversity || "Not Set"}
          />

          <HeroCard
            title="Intended Major"
            value={profile?.major || "Not Set"}
          />

          <HeroCard
            title="SAT Score"
            value={profile?.sat || "N/A"}
          />

          <HeroCard
            title="Applications"
            value={totalApplications}
          />

        </div>

      </div>

    </section>
  );
}

function HeroCard({ title, value }) {
  return (
    <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-6">

      <p className="text-blue-100 text-sm uppercase tracking-wide">
        {title}
      </p>

      <h3 className="mt-3 text-2xl font-bold break-words">
        {value}
      </h3>

    </div>
  );
}