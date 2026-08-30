import { motion } from "framer-motion";
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

import { Button } from "../ui/Button";

export default function HeroLeft() {
  const navigate = useNavigate();

  const [showDemo, setShowDemo] =
    useState(false);

  // ==========================================================
  // CLOSE DEMO
  // ==========================================================

  const closeDemo = () => {
    setShowDemo(false);
  };

  // ==========================================================
  // OPEN FEATURE FROM DEMO
  // ==========================================================

  const openFeature = (path) => {
    setShowDemo(false);

    navigate(path);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <>
      {/* ======================================================
          HERO CONTENT
      ====================================================== */}

      <motion.div
        initial={{
          opacity: 0,
          y: 50,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 0.8,
        }}
        className="max-w-2xl"
      >
        {/* Badge */}

        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-5 py-2 text-cyan-300 backdrop-blur-xl">
          <Sparkles size={18} />

          Trusted by Future Ivy League Applicants
        </div>

        {/* Heading */}

        <h1 className="mt-10 text-6xl font-black leading-tight tracking-tight text-white lg:text-7xl">
          The AI Operating System

          <span className="block bg-gradient-to-r from-cyan-400 via-blue-400 to-violet-500 bg-clip-text text-transparent">
            for College Admissions
          </span>
        </h1>

        {/* Subtitle */}

        <p className="mt-10 max-w-2xl text-xl leading-9 text-slate-300">
          Everything you need for your university applications in one
          intelligent platform. Analyze resumes, review essays,
          discover scholarships, prepare for interviews, and receive
          personalized admission guidance—all powered by AI.
        </p>

        {/* Buttons */}

        <div className="mt-12 flex flex-wrap gap-5">

          <Button
            size="lg"
            className="rounded-2xl bg-blue-600 px-8 hover:bg-blue-500"
            onClick={() =>
              navigate("/signup")
            }
          >
            Get Started Free

            <ArrowRight
              className="ml-2"
              size={18}
            />
          </Button>

          <Button
            variant="outline"
            size="lg"
            className="rounded-2xl border-white/20 bg-white/5 text-white backdrop-blur-xl hover:bg-white/10"
            onClick={() =>
              setShowDemo(true)
            }
          >
            Watch Demo
          </Button>

        </div>

        {/* Features */}

        <div className="mt-12 grid grid-cols-2 gap-5">

          <Feature text="AI Essay Reviewer" />
          <Feature text="Resume Analyzer" />
          <Feature text="Scholarship Finder" />
          <Feature text="Interview Coach" />

        </div>

      </motion.div>

      {/* ========================================================
          DEMO MODAL
      ======================================================== */}

      {showDemo && (
        <div
          className="
            fixed
            inset-0
            z-[9999]
            overflow-y-auto
            bg-black/75
            p-4
            backdrop-blur-md
            sm:p-6
            md:p-8
          "
          onClick={closeDemo}
        >

          {/* ====================================================
              MODAL WRAPPER
          ==================================================== */}

          <div
            className="
              flex
              min-h-full
              items-center
              justify-center
            "
          >

            {/* ==================================================
                MODAL
            ================================================== */}

            <motion.div
              initial={{
                opacity: 0,
                scale: 0.94,
                y: 20,
              }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
              }}
              transition={{
                duration: 0.25,
              }}
              onClick={(e) =>
                e.stopPropagation()
              }
              className="
                my-4
                flex
                max-h-[calc(100vh-2rem)]
                w-full
                max-w-4xl
                flex-col
                overflow-y-auto
                overscroll-contain
                rounded-[2rem]
                border
                border-white/10
                bg-slate-950
                shadow-2xl
                sm:my-6
                sm:max-h-[calc(100vh-3rem)]
              "
            >

              {/* ==================================================
                  MODAL HEADER
              ================================================== */}

              <div
                className="
                  sticky
                  top-0
                  z-20
                  shrink-0
                  overflow-hidden
                  rounded-t-[2rem]
                  bg-gradient-to-r
                  from-blue-600
                  via-indigo-600
                  to-violet-700
                "
              >

                <div
                  className="
                    absolute
                    -right-20
                    -top-20
                    h-64
                    w-64
                    rounded-full
                    bg-white/10
                    blur-3xl
                  "
                />

                <div className="relative flex items-start justify-between gap-6 px-6 py-7 sm:px-8 sm:py-8">

                  <div>

                    <p
                      className="
                        text-sm
                        font-bold
                        uppercase
                        tracking-[0.2em]
                        text-blue-100
                      "
                    >
                      EduBridgeAI Demo
                    </p>

                    <h2
                      className="
                        mt-2
                        text-3xl
                        font-black
                        text-white
                        md:text-4xl
                      "
                    >
                      Your admission journey,
                      <span className="block text-cyan-200">
                        organized in one place.
                      </span>
                    </h2>

                    <p
                      className="
                        mt-3
                        max-w-2xl
                        leading-7
                        text-blue-100
                      "
                    >
                      Explore how EduBridgeAI brings university
                      discovery, application preparation,
                      scholarships, interviews, and planning
                      together.
                    </p>

                  </div>

                  {/* CLOSE */}

                  <button
                    type="button"
                    onClick={closeDemo}
                    className="
                      flex
                      h-11
                      w-11
                      shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      bg-white/10
                      text-white
                      transition
                      hover:bg-white/20
                    "
                    aria-label="Close demo"
                    title="Close demo"
                  >
                    <X size={22} />
                  </button>

                </div>

              </div>

              {/* ==================================================
                  MODAL CONTENT
              ================================================== */}

              <div className="shrink-0 p-6 sm:p-8 md:p-10">

                <p className="mb-6 text-center text-sm text-slate-400">
                  Click any feature below to explore it.
                </p>

                {/* ==================================================
                    DEMO CARDS
                ================================================== */}

                <div className="grid gap-5 md:grid-cols-2">

                  <DemoCard
                    icon="🎓"
                    title="Find Universities"
                    description="Build a personalized university list based on your academics, SAT score, major, financial needs, and preferences."
                    color="from-blue-500 to-indigo-600"
                    onClick={() =>
                      openFeature(
                        "/college-matcher"
                      )
                    }
                  />

                  <DemoCard
                    icon="📝"
                    title="Improve Your Essays"
                    description="Receive structured AI feedback on storytelling, authenticity, writing quality, and admissions impact."
                    color="from-violet-500 to-purple-600"
                    onClick={() =>
                      openFeature(
                        "/essay-reviewer"
                      )
                    }
                  />

                  <DemoCard
                    icon="💰"
                    title="Discover Scholarships"
                    description="Explore relevant scholarship opportunities and financial-aid guidance based on your profile."
                    color="from-cyan-500 to-blue-600"
                    onClick={() =>
                      openFeature(
                        "/scholarships"
                      )
                    }
                  />

                  <DemoCard
                    icon="🎤"
                    title="Practice Interviews"
                    description="Prepare for admission interviews with AI-powered questions, response analysis, and personalized feedback."
                    color="from-emerald-500 to-teal-600"
                    onClick={() =>
                      openFeature(
                        "/interview-coach"
                      )
                    }
                  />

                </div>

                {/* ==================================================
                    PERSONALIZED STRATEGY
                ================================================== */}

                <div
                  className="
                    mt-6
                    rounded-3xl
                    border
                    border-white/10
                    bg-white/5
                    p-6
                    backdrop-blur-xl
                  "
                >

                  <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">

                    <div>

                      <p
                        className="
                          text-sm
                          font-bold
                          uppercase
                          tracking-[0.18em]
                          text-cyan-400
                        "
                      >
                        Personalized Strategy
                      </p>

                      <h3
                        className="
                          mt-2
                          text-2xl
                          font-bold
                          text-white
                        "
                      >
                        Turn your profile into an action plan.
                      </h3>

                      <p
                        className="
                          mt-2
                          max-w-2xl
                          leading-7
                          text-slate-400
                        "
                      >
                        EduBridgeAI helps you identify strengths,
                        improvement areas, and practical next steps
                        for your admission journey.
                      </p>

                    </div>

                    <div
                      className="
                        flex
                        h-16
                        w-16
                        shrink-0
                        items-center
                        justify-center
                        rounded-2xl
                        bg-gradient-to-br
                        from-cyan-500
                        via-blue-600
                        to-violet-600
                        text-3xl
                        shadow-xl
                      "
                    >
                      🚀
                    </div>

                  </div>

                </div>

                {/* ==================================================
                    ACTION BUTTONS
                ================================================== */}

                <div
                  className="
                    mt-8
                    flex
                    flex-col
                    gap-4
                    sm:flex-row
                    sm:justify-end
                  "
                >

                  <button
                    type="button"
                    onClick={closeDemo}
                    className="
                      rounded-2xl
                      border
                      border-white/10
                      bg-white/5
                      px-6
                      py-3
                      font-semibold
                      text-white
                      transition
                      hover:bg-white/10
                    "
                  >
                    Close Demo
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      openFeature(
                        "/signup"
                      )
                    }
                    className="
                      rounded-2xl
                      bg-gradient-to-r
                      from-cyan-500
                      via-blue-600
                      to-violet-600
                      px-7
                      py-3
                      font-bold
                      text-white
                      shadow-xl
                      transition
                      hover:scale-105
                    "
                  >
                    Get Started Free →
                  </button>

                </div>

              </div>

            </motion.div>

          </div>

        </div>
      )}

    </>
  );
}

// ============================================================
// FEATURE
// ============================================================

function Feature({
  text,
}) {
  return (
    <div className="flex items-center gap-3">

      <CheckCircle2
        size={20}
        className="text-cyan-400"
      />

      <span className="font-medium text-slate-300">
        {text}
      </span>

    </div>
  );
}

// ============================================================
// DEMO CARD
// ============================================================

function DemoCard({
  icon,
  title,
  description,
  color,
  onClick,
}) {
  return (
    <motion.button
      type="button"
      whileHover={{
        y: -4,
      }}
      whileTap={{
        scale: 0.99,
      }}
      onClick={onClick}
      className="
        w-full
        cursor-pointer
        rounded-3xl
        border
        border-white/10
        bg-white/5
        p-6
        text-left
        backdrop-blur-xl
        transition-all
        hover:border-cyan-400/30
        hover:bg-white/[0.08]
      "
    >

      <div className="flex items-start gap-4">

        <div
          className={`
            flex
            h-14
            w-14
            shrink-0
            items-center
            justify-center
            rounded-2xl
            bg-gradient-to-r
            ${color}
            text-2xl
            shadow-lg
          `}
        >
          {icon}
        </div>

        <div className="min-w-0">

          <h3
            className="
              text-xl
              font-bold
              text-white
            "
          >
            {title}
          </h3>

          <p
            className="
              mt-2
              leading-7
              text-slate-400
            "
          >
            {description}
          </p>

          <div className="mt-4 text-sm font-bold text-cyan-400">
            Explore feature →
          </div>

        </div>

      </div>

    </motion.button>
  );
}