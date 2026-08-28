import { useEffect, useState } from "react";

export default function InterviewHero() {
  const [activeFeature, setActiveFeature] = useState(0);

  const features = [
    {
      label: "Realistic Questions",
      description: "Practice questions designed around university-style interviews.",
      icon: "◎",
    },
    {
      label: "AI Evaluation",
      description: "Get detailed feedback across the dimensions that matter.",
      icon: "✦",
    },
    {
      label: "Performance Score",
      description: "Track confidence, clarity, leadership and authenticity.",
      icon: "↗",
    },
    {
      label: "Interview History",
      description: "Build a record of your progress across practice sessions.",
      icon: "◷",
    },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveFeature((current) => (current + 1) % features.length);
    }, 3500);

    return () => clearInterval(interval);
  }, [features.length]);

  return (
    <section className="relative mb-8 overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#111d45] via-[#172b68] to-[#32156f] px-7 py-9 text-white shadow-[0_25px_80px_rgba(15,23,42,0.35)] sm:px-9 lg:px-12 lg:py-11">
      {/* ============================================================
          AMBIENT BACKGROUND
      ============================================================ */}

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Blue glow */}
        <div className="absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-cyan-400/15 blur-3xl animate-pulse" />

        {/* Purple glow */}
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-purple-500/20 blur-3xl" />

        {/* Bottom blue glow */}
        <div className="absolute bottom-[-180px] left-1/3 h-96 w-96 rounded-full bg-blue-500/15 blur-3xl" />

        {/* Decorative grid */}
        <div
          className="absolute inset-0 opacity-[0.045]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "42px 42px",
          }}
        />

        {/* Decorative circles */}
        <div className="absolute right-[28%] top-10 h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_20px_rgba(103,232,249,0.9)]" />

        <div className="absolute bottom-16 left-[45%] h-1.5 w-1.5 rounded-full bg-purple-300 shadow-[0_0_16px_rgba(196,181,253,0.9)]" />
      </div>

      {/* ============================================================
          CONTENT
      ============================================================ */}

      <div className="relative z-10 flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
        {/* ==========================================================
            LEFT SIDE
        ========================================================== */}

        <div className="max-w-4xl">
          {/* Status badge */}

          <div className="inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/[0.08] px-4 py-2.5 shadow-lg backdrop-blur-xl">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-60" />

              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </span>

            <span className="text-xs font-bold uppercase tracking-[0.16em] text-blue-100">
              AI Interview Intelligence
            </span>
          </div>

          {/* Heading */}

          <h1 className="mt-7 max-w-4xl text-4xl font-black leading-[1.05] tracking-[-0.04em] sm:text-5xl lg:text-[4.2rem]">
            Practice university
            <br />

            <span className="bg-gradient-to-r from-white via-cyan-200 to-purple-300 bg-clip-text text-transparent">
              interviews like a pro.
            </span>
          </h1>

          {/* Description */}

          <p className="mt-6 max-w-3xl text-base leading-7 text-blue-100/90 sm:text-lg">
            Turn interview practice into a competitive advantage. Practice
            realistic admission questions, receive AI-powered evaluation, and
            understand exactly how you can communicate your story more
            effectively.
          </p>

          {/* ========================================================
              FEATURE PILLS
          ======================================================== */}

          <div className="mt-8 flex flex-wrap gap-3">
            {features.map((feature, index) => {
              const active = activeFeature === index;

              return (
                <button
                  key={feature.label}
                  type="button"
                  onClick={() => setActiveFeature(index)}
                  className={`group inline-flex items-center gap-2.5 rounded-full border px-4 py-2.5 text-sm font-semibold transition-all duration-300 ${
                    active
                      ? "border-white/30 bg-white/[0.16] text-white shadow-lg shadow-black/10"
                      : "border-white/10 bg-white/[0.06] text-blue-100/80 hover:border-white/20 hover:bg-white/[0.10] hover:text-white"
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-xs transition-all ${
                      active
                        ? "bg-white text-indigo-700"
                        : "bg-white/10 text-cyan-200"
                    }`}
                  >
                    {feature.icon}
                  </span>

                  {feature.label}
                </button>
              );
            })}
          </div>

          {/* Feature explanation */}

          <div className="mt-5 min-h-[48px] max-w-2xl">
            <div
              key={activeFeature}
              className="animate-[fadeIn_0.45s_ease-out]"
            >
              <p className="text-sm leading-6 text-blue-100/75">
                {features[activeFeature].description}
              </p>
            </div>
          </div>
        </div>

        {/* ==========================================================
            RIGHT SIDE — AI INTERVIEW VISUAL
        ========================================================== */}

        <div className="relative flex flex-shrink-0 items-center justify-center lg:mr-3">
          {/* Outer glow */}

          <div className="absolute h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />

          {/* Orbital ring */}

          <div className="absolute h-64 w-64 rounded-full border border-white/10 animate-[spin_18s_linear_infinite]" />

          <div className="absolute h-52 w-52 rounded-full border border-dashed border-cyan-300/10 animate-[spin_12s_linear_infinite_reverse]" />

          {/* Main glass orb */}

          <div className="relative flex h-56 w-56 items-center justify-center rounded-[2.5rem] border border-white/15 bg-white/[0.08] shadow-2xl shadow-black/20 backdrop-blur-2xl sm:h-60 sm:w-60">
            {/* Inner gradient */}

            <div className="absolute inset-4 rounded-[2rem] bg-gradient-to-br from-blue-400/15 via-indigo-500/10 to-purple-500/20" />

            {/* Microphone icon */}

            <div className="relative z-10 flex h-28 w-28 items-center justify-center rounded-[2rem] border border-white/15 bg-gradient-to-br from-cyan-400/20 via-blue-500/20 to-purple-500/30 shadow-[0_0_50px_rgba(59,130,246,0.18)]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-14 w-14 text-cyan-200"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect
                  x="9"
                  y="2"
                  width="6"
                  height="12"
                  rx="3"
                />

                <path d="M5 11a7 7 0 0 0 14 0" />

                <path d="M12 18v4" />

                <path d="M8 22h8" />
              </svg>
            </div>

            {/* LIVE indicator */}

            <div className="absolute -right-3 top-8 flex items-center gap-2 rounded-full border border-emerald-300/20 bg-slate-950/70 px-3 py-2 shadow-xl backdrop-blur-xl">
              <span className="relative flex h-2 w-2">
                <span className="absolute h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />

                <span className="relative h-2 w-2 rounded-full bg-emerald-400" />
              </span>

              <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-300">
                AI Live
              </span>
            </div>

            {/* Score indicator */}

            <div className="absolute -bottom-4 -left-7 rounded-2xl border border-white/10 bg-slate-950/75 px-4 py-3 shadow-xl backdrop-blur-xl">
              <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
                Performance
              </p>

              <div className="mt-1 flex items-center gap-2">
                <span className="text-lg font-black text-white">
                  AI Analysis
                </span>

                <span className="text-cyan-300">✦</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================
          BOTTOM META STRIP
      ============================================================ */}

      <div className="relative z-10 mt-9 grid gap-3 border-t border-white/10 pt-6 sm:grid-cols-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-cyan-200">
            ◎
          </div>

          <div>
            <p className="text-xs font-bold text-white">
              University-focused
            </p>

            <p className="text-[11px] text-blue-100/60">
              Harvard · MIT · Stanford · more
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-purple-200">
            ✦
          </div>

          <div>
            <p className="text-xs font-bold text-white">
              AI-powered evaluation
            </p>

            <p className="text-[11px] text-blue-100/60">
              Feedback built around your response
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-emerald-200">
            ↗
          </div>

          <div>
            <p className="text-xs font-bold text-white">
              Improve every session
            </p>

            <p className="text-[11px] text-blue-100/60">
              Practice → evaluate → improve
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}