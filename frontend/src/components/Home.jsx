import Navbar from "../components/Navbar";

import Hero from "../components/landing/Hero";
import Stats from "../components/landing/Stats";
import Features from "../components/landing/Features";

import HowItWorks from "../components/HowItWorks";
import Testimonials from "../components/Testimonials";
import FAQ from "../components/FAQ";
import CTA from "../components/CTA";
import Footer from "../components/Footer";

export default function Home() {
  return (
    <div className="bg-slate-950 text-white">

      {/* =====================================================
          NAVIGATION
      ===================================================== */}

      <Navbar />

      {/* =====================================================
          HERO
      ===================================================== */}

      <Hero />

      {/* =====================================================
          STATISTICS
      ===================================================== */}

      <Stats />

      {/* =====================================================
          FEATURES
      ===================================================== */}

      <section
        id="features"
        className="scroll-mt-20"
      >
        <Features />
      </section>

      {/* =====================================================
          HOW IT WORKS
      ===================================================== */}

      <HowItWorks />

      {/* =====================================================
          ABOUT
      ===================================================== */}

      <section
        id="about"
        className="scroll-mt-20 bg-slate-950 py-32"
      >
        <div className="mx-auto max-w-7xl px-8">

          {/* HEADING */}

          <div className="mx-auto max-w-4xl text-center">

            <p className="text-sm font-bold uppercase tracking-[0.25em] text-cyan-400">
              About EduBridgeAI
            </p>

            <h2 className="mt-5 text-5xl font-black text-white md:text-6xl">

              Making the college admissions journey

              <span className="block bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 bg-clip-text text-transparent">
                easier to navigate.
              </span>

            </h2>

            <p className="mt-7 text-lg leading-9 text-slate-400 md:text-xl">
              EduBridgeAI is an AI-powered educational platform designed
              to help students organize, prepare for, and navigate the
              college admissions process.
            </p>

            <p className="mt-5 text-lg leading-9 text-slate-400 md:text-xl">
              The platform brings together university discovery,
              scholarship research, essay feedback, resume analysis,
              interview preparation, and admission planning in one place.
            </p>

          </div>

          {/* ABOUT CARDS */}

          <div className="mt-16 grid gap-8 md:grid-cols-3">

            {/* UNIVERSITY GUIDANCE */}

            <div className="
              rounded-3xl
              border
              border-white/10
              bg-white/5
              p-8
              backdrop-blur-xl
              transition
              hover:-translate-y-1
              hover:border-cyan-500/30
            ">

              <div className="
                flex
                h-14
                w-14
                items-center
                justify-center
                rounded-2xl
                bg-gradient-to-r
                from-cyan-500
                to-blue-600
                text-2xl
              ">
                🎓
              </div>

              <h3 className="mt-6 text-2xl font-bold text-white">
                University Guidance
              </h3>

              <p className="mt-4 leading-8 text-slate-400">
                Explore universities using personalized recommendations
                based on academic information, interests, goals, and
                application preferences.
              </p>

            </div>

            {/* AI PREPARATION */}

            <div className="
              rounded-3xl
              border
              border-white/10
              bg-white/5
              p-8
              backdrop-blur-xl
              transition
              hover:-translate-y-1
              hover:border-violet-500/30
            ">

              <div className="
                flex
                h-14
                w-14
                items-center
                justify-center
                rounded-2xl
                bg-gradient-to-r
                from-violet-500
                to-indigo-600
                text-2xl
              ">
                🤖
              </div>

              <h3 className="mt-6 text-2xl font-bold text-white">
                AI-Powered Preparation
              </h3>

              <p className="mt-4 leading-8 text-slate-400">
                Use AI tools to review essays, analyze resumes, prepare
                for interviews, and build a structured admission strategy.
              </p>

            </div>

            {/* ONE WORKSPACE */}

            <div className="
              rounded-3xl
              border
              border-white/10
              bg-white/5
              p-8
              backdrop-blur-xl
              transition
              hover:-translate-y-1
              hover:border-blue-500/30
            ">

              <div className="
                flex
                h-14
                w-14
                items-center
                justify-center
                rounded-2xl
                bg-gradient-to-r
                from-blue-500
                to-cyan-500
                text-2xl
              ">
                🚀
              </div>

              <h3 className="mt-6 text-2xl font-bold text-white">
                One Admission Workspace
              </h3>

              <p className="mt-4 leading-8 text-slate-400">
                Keep university recommendations, scholarships, essays,
                resumes, interviews, saved items, and planning tools
                together in one platform.
              </p>

            </div>

          </div>

        </div>
      </section>

      {/* =====================================================
          PRICING
      ===================================================== */}

      <section
        id="pricing"
        className="scroll-mt-20 bg-slate-950 py-32"
      >
        <div className="mx-auto max-w-5xl px-8">

          {/* HEADING */}

          <div className="mx-auto max-w-3xl text-center">

            <p className="text-sm font-bold uppercase tracking-[0.25em] text-cyan-400">
              Pricing
            </p>

            <h2 className="mt-5 text-5xl font-black text-white md:text-6xl">

              Simple.

              <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 bg-clip-text text-transparent">
                {" "}Free.
              </span>

            </h2>

            <p className="mt-6 text-lg leading-8 text-slate-400 md:text-xl">
              EduBridgeAI is currently available to students for free.
              There are no paid subscription plans at this time.
            </p>

          </div>

          {/* FREE PLAN */}

          <div className="
            mx-auto
            mt-16
            max-w-2xl
            rounded-[2rem]
            border
            border-cyan-500/30
            bg-gradient-to-br
            from-cyan-500/10
            via-blue-500/10
            to-violet-500/10
            p-10
            text-center
            shadow-2xl
            shadow-blue-950/20
          ">

            <div className="
              mx-auto
              flex
              h-16
              w-16
              items-center
              justify-center
              rounded-2xl
              bg-gradient-to-r
              from-cyan-500
              via-blue-600
              to-violet-600
              text-3xl
              shadow-xl
            ">
              ✨
            </div>

            <p className="
              mt-7
              text-sm
              font-bold
              uppercase
              tracking-[0.2em]
              text-cyan-400
            ">
              Student Access
            </p>

            <h3 className="mt-3 text-4xl font-black text-white">
              Free
            </h3>

            <div className="mt-2 text-5xl font-black text-white">
              $0
            </div>

            <p className="mx-auto mt-5 max-w-xl leading-8 text-slate-400">
              Access the current EduBridgeAI platform without a paid
              subscription.
            </p>

            {/* FEATURES */}

            <div className="mt-8 grid gap-4 text-left sm:grid-cols-2">

              <div className="
                rounded-2xl
                border
                border-white/10
                bg-white/5
                p-4
                text-slate-300
              ">
                ✓ AI Essay Reviewer
              </div>

              <div className="
                rounded-2xl
                border
                border-white/10
                bg-white/5
                p-4
                text-slate-300
              ">
                ✓ Resume Analyzer
              </div>

              <div className="
                rounded-2xl
                border
                border-white/10
                bg-white/5
                p-4
                text-slate-300
              ">
                ✓ Scholarship Finder
              </div>

              <div className="
                rounded-2xl
                border
                border-white/10
                bg-white/5
                p-4
                text-slate-300
              ">
                ✓ University Matching
              </div>

              <div className="
                rounded-2xl
                border
                border-white/10
                bg-white/5
                p-4
                text-slate-300
              ">
                ✓ Interview Preparation
              </div>

              <div className="
                rounded-2xl
                border
                border-white/10
                bg-white/5
                p-4
                text-slate-300
              ">
                ✓ Admission Planning
              </div>

            </div>

            {/* CTA */}

            <a
              href="/signup"
              className="
                mt-10
                inline-flex
                items-center
                justify-center
                rounded-2xl
                bg-gradient-to-r
                from-cyan-500
                via-blue-600
                to-violet-600
                px-8
                py-4
                font-bold
                text-white
                shadow-xl
                transition
                hover:scale-105
                hover:shadow-2xl
              "
            >
              Get Started Free
            </a>

          </div>

        </div>
      </section>

      {/* =====================================================
          TESTIMONIALS / PLATFORM CAPABILITIES
      ===================================================== */}

      <Testimonials />

      {/* =====================================================
          FAQ
      ===================================================== */}

      <FAQ />

      {/* =====================================================
          CTA
      ===================================================== */}

      <CTA />

      {/* =====================================================
          FOOTER
      ===================================================== */}

      <Footer />

    </div>
  );
}