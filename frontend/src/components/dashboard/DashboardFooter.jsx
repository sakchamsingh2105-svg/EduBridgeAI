import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

export default function DashboardFooter() {
  const navigate = useNavigate();

  const [activeModal, setActiveModal] = useState(null);

  // ==========================================================
  // NAVIGATION
  // ==========================================================

  const goTo = (path) => {
    navigate(path);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ==========================================================
  // SUPPORT EMAIL
  // ==========================================================

  const openSupportEmail = () => {
    window.open(
      "https://mail.google.com/mail/?view=cm&fs=1&to=edubridgeai26@gmail.com&su=EduBridgeAI%20Support",
      "_blank",
      "noopener,noreferrer"
    );
  };

  // ==========================================================
  // BACK TO TOP
  // ==========================================================

  const backToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ==========================================================
  // QUICK LINKS
  // ==========================================================

  const quickLinks = [
    {
      label: "Dashboard",
      path: "/dashboard",
    },
    {
      label: "Profile",
      path: "/profile",
    },
    {
      label: "Essay Reviewer",
      path: "/essay-reviewer",
    },
    {
      label: "Resume Analyzer",
      path: "/resume",
    },
    {
      label: "Scholarships",
      path: "/scholarships",
    },
  ];

  // ==========================================================
  // MODAL CONTENT
  // ==========================================================

  const modalContent = {
    privacy: {
      title: "Privacy Policy",
      content: (
        <>
          <p>
            EduBridgeAI respects your privacy and is committed to protecting
            your personal information.
          </p>

          <p>
            Your account information, profile information, application data,
            essays, resumes, and other information used by EduBridgeAI are
            stored securely using Firebase services.
          </p>

          <p>
            EduBridgeAI uses your information to provide AI-powered college
            admission assistance and improve your experience with the
            platform.
          </p>

          <p>
            We do not intentionally sell your personal information to third
            parties.
          </p>

          <p>
            While we take reasonable measures to protect your information,
            users should avoid submitting highly sensitive information that
            is not necessary for using the platform.
          </p>
        </>
      ),
    },

    terms: {
      title: "Terms of Service",
      content: (
        <>
          <p>
            By using EduBridgeAI, you agree to use the platform responsibly
            and only for lawful purposes.
          </p>

          <p>
            EduBridgeAI provides AI-generated educational and college
            admission guidance. AI recommendations should be treated as
            guidance and should be independently verified before making
            important application decisions.
          </p>

          <p>
            EduBridgeAI does not guarantee admission, scholarships,
            acceptance, financial aid, or any particular application outcome.
          </p>

          <p>
            Users are responsible for verifying application requirements,
            deadlines, eligibility criteria, scholarship information, and
            other important information with the relevant university or
            official organization.
          </p>

          <p>
            EduBridgeAI is an independent educational platform and is not
            affiliated with, endorsed by, or officially connected to any
            university unless explicitly stated otherwise.
          </p>
        </>
      ),
    },
  };

  return (
    <>
      {/* ==========================================================
          FOOTER
      ========================================================== */}

      <motion.footer
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="mt-24 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        {/* ========================================================
            TOP GRADIENT
        ======================================================== */}

        <div className="h-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600" />

        <div className="p-10">
          {/* ======================================================
              MAIN FOOTER GRID
          ====================================================== */}

          <div className="grid gap-10 lg:grid-cols-3">
            {/* ====================================================
                BRAND
            ==================================================== */}

            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-r from-blue-600 to-violet-600 text-2xl">
                  ✨
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                    EduBridgeAI
                  </h2>

                  <p className="text-slate-500 dark:text-slate-400">
                    AI College Admission Platform
                  </p>
                </div>
              </div>

              <p className="mt-6 leading-8 text-slate-500 dark:text-slate-400">
                Helping ambitious students build stronger college applications
                using AI.
              </p>

              <p className="mt-4 text-sm font-medium leading-7 text-slate-500 dark:text-slate-400">
                Built to help students plan smarter, prepare stronger, and
                navigate college admissions with confidence.
              </p>

              {/* ==================================================
                  INDEPENDENT PLATFORM NOTICE
              ================================================== */}

              <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50 p-4 dark:border-blue-900/40 dark:bg-blue-950/30">
                <p className="text-xs leading-6 text-slate-600 dark:text-slate-400">
                  EduBridgeAI is an independent educational platform and is
                  not affiliated with or endorsed by any university unless
                  explicitly stated.
                </p>
              </div>
            </div>

            {/* ====================================================
                QUICK LINKS
            ==================================================== */}

            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                Quick Links
              </h3>

              <div className="mt-6 space-y-3">
                {quickLinks.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => goTo(item.path)}
                    className="block cursor-pointer text-left text-slate-500 transition-all duration-200 hover:translate-x-1 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* ====================================================
                CONNECT
            ==================================================== */}

            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                Connect
              </h3>

              <div className="mt-6 flex gap-4">
                {/* ==================================================
                    GITHUB
                ================================================== */}

                <button
                  type="button"
                  onClick={() =>
                    window.open(
                      "https://github.com/sakchamkumar/EduBridgeAI",
                      "_blank",
                      "noopener,noreferrer"
                    )
                  }
                  aria-label="EduBridgeAI GitHub Repository"
                  title="EduBridgeAI GitHub Repository"
                  className="h-14 w-14 cursor-pointer rounded-2xl bg-slate-100 text-2xl transition hover:scale-110 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700"
                >
                  🐙
                </button>

                {/* ==================================================
                    LINKEDIN
                ================================================== */}

                <button
                  type="button"
                  onClick={() =>
                    window.open(
                      "https://www.linkedin.com/",
                      "_blank",
                      "noopener,noreferrer"
                    )
                  }
                  aria-label="LinkedIn"
                  title="LinkedIn"
                  className="h-14 w-14 cursor-pointer rounded-2xl bg-slate-100 text-2xl transition hover:scale-110 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700"
                >
                  💼
                </button>

                {/* ==================================================
                    EMAIL
                ================================================== */}

                <button
                  type="button"
                  onClick={openSupportEmail}
                  aria-label="Email EduBridgeAI"
                  title="Email EduBridgeAI"
                  className="h-14 w-14 cursor-pointer rounded-2xl bg-slate-100 text-2xl transition hover:scale-110 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700"
                >
                  ✉️
                </button>
              </div>

              {/* ==================================================
                  EMAIL ADDRESS
              ================================================== */}

              <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                edubridgeai26@gmail.com
              </p>

              {/* ==================================================
                  AI GUIDANCE NOTICE
              ================================================== */}

              <p className="mt-5 max-w-md text-xs leading-6 text-slate-500 dark:text-slate-400">
                AI-generated recommendations are provided for educational and
                informational purposes. Always verify important admissions,
                scholarship, and university information with official sources.
              </p>

              {/* ==================================================
                  BACK TO TOP
              ================================================== */}

              <button
                type="button"
                onClick={backToTop}
                className="mt-8 cursor-pointer rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-3 font-semibold text-white shadow-lg transition-all duration-200 hover:scale-105 hover:shadow-xl"
              >
                ↑ Back to Top
              </button>
            </div>
          </div>

          {/* ====================================================
              BOTTOM BAR
          ==================================================== */}

          <div className="mt-12 flex flex-col justify-between gap-5 border-t border-slate-200 pt-8 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400 md:flex-row md:items-center">
            {/* ==================================================
                COPYRIGHT
            ================================================== */}

            <div className="space-y-2">
              <p>
                © {new Date().getFullYear()} EduBridgeAI. All Rights Reserved.
              </p>

              <p className="text-xs text-slate-400 dark:text-slate-500">
                EduBridgeAI is an independent AI-powered educational platform.
              </p>
            </div>

            {/* ==================================================
                LEGAL LINKS
            ================================================== */}

            <div className="flex flex-wrap gap-6">
              {/* PRIVACY */}

              <button
                type="button"
                onClick={() => setActiveModal("privacy")}
                className="cursor-pointer transition hover:text-blue-600 dark:hover:text-blue-400"
              >
                Privacy
              </button>

              {/* TERMS */}

              <button
                type="button"
                onClick={() => setActiveModal("terms")}
                className="cursor-pointer transition hover:text-blue-600 dark:hover:text-blue-400"
              >
                Terms
              </button>

              {/* SUPPORT */}

              <button
                type="button"
                onClick={openSupportEmail}
                className="cursor-pointer transition hover:text-blue-600 dark:hover:text-blue-400"
              >
                Support
              </button>
            </div>
          </div>
        </div>
      </motion.footer>

      {/* ==========================================================
          PRIVACY / TERMS MODAL
      ========================================================== */}

      {activeModal && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setActiveModal(null)}
        >
          <motion.div
            initial={{
              opacity: 0,
              scale: 0.95,
              y: 20,
            }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
            }}
            transition={{
              duration: 0.2,
            }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[80vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          >
            {/* ==================================================
                MODAL HEADER
            ================================================== */}

            <div className="flex items-center justify-between border-b border-slate-200 p-6 dark:border-slate-800">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                {modalContent[activeModal].title}
              </h2>

              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="h-10 w-10 cursor-pointer rounded-xl bg-slate-100 text-xl text-slate-600 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            {/* ==================================================
                MODAL BODY
            ================================================== */}

            <div className="space-y-5 p-6 leading-7 text-slate-600 dark:text-slate-300">
              {modalContent[activeModal].content}
            </div>

            {/* ==================================================
                MODAL FOOTER
            ================================================== */}

            <div className="flex justify-end border-t border-slate-200 p-6 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="cursor-pointer rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-3 font-semibold text-white transition hover:scale-105"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}