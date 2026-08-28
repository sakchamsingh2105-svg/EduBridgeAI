import { auth } from "../../firebase";

export default function DashboardHero({ profile, totalApplications }) {
  const fullName =
    auth.currentUser?.displayName ||
    profile?.fullName ||
    profile?.name ||
    "Student";

  const firstName = fullName.split(" ")[0];

  const hour = new Date().getHours();

  let greeting = "Good Evening";

  if (hour < 12) {
    greeting = "Good Morning";
  } else if (hour < 17) {
    greeting = "Good Afternoon";
  }

  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-700 p-6 sm:p-8 lg:p-10 text-white shadow-2xl">

      {/* Background Effects */}
      <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
      <div className="absolute -left-20 -bottom-20 h-64 w-64 rounded-full bg-cyan-400/20 blur-3xl" />

      <div className="relative">

        {/* Greeting */}
        <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight">
          {greeting}, {firstName} 👋
        </h1>

        <p className="mt-4 max-w-3xl text-lg sm:text-xl text-blue-100 leading-8 sm:leading-9">
          Welcome back! Here's a snapshot of your college admission journey and
          personalized AI insights to help you move one step closer to your
          dream university.
        </p>

        {/* Hero Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5 lg:gap-6 mt-10 lg:mt-12">

          {/* Dream University */}
          <div className="lg:col-span-4">
            <HeroCard
              title="Dream University"
              value={profile?.dreamUniversity || "Not Set"}
              large
            />
          </div>

          {/* Intended Major */}
          <div className="lg:col-span-4">
            <HeroCard
              title="Intended Major"
              value={profile?.major || "Not Set"}
              large
            />
          </div>

          {/* SAT */}
          <div className="lg:col-span-2">
            <HeroCard
              title="SAT Score"
              value={profile?.sat || "N/A"}
            />
          </div>

          {/* Applications */}
          <div className="lg:col-span-2">
            <HeroCard
              title="Applications"
              value={totalApplications ?? 0}
            />
          </div>

        </div>
      </div>
    </section>
  );
}


function HeroCard({ title, value, large = false }) {
  return (
    <div
      className={`
        h-full
        min-h-[150px]
        sm:min-h-[170px]
        rounded-2xl
        border
        border-white/20
        bg-white/10
        backdrop-blur-md
        transition-all
        duration-300
        hover:bg-white/15
        hover:scale-[1.02]
        overflow-hidden

        ${large ? "p-5 sm:p-6" : "p-5"}
      `}
    >

      {/* Card Title */}
      <p
        className="
          text-xs
          sm:text-sm
          font-semibold
          uppercase
          tracking-wide
          sm:tracking-wider
          text-cyan-200
          whitespace-nowrap
        "
      >
        {title}
      </p>

      {/* Card Value */}
      <div className="mt-5 sm:mt-6 flex min-h-[80px] items-center">

        <h3
          className={`
            font-bold
            leading-tight
            break-words
            max-w-full

            ${
              large
                ? "text-2xl sm:text-3xl"
                : "text-3xl sm:text-3xl"
            }
          `}
        >
          {value}
        </h3>

      </div>
    </div>
  );
}