import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { GraduationCap, Menu, X } from "lucide-react";

export default function Navbar() {
  const [scrolled, setScrolled] =
    useState(false);

  const [mobileOpen, setMobileOpen] =
    useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(
        window.scrollY > 40
      );
    };

    window.addEventListener(
      "scroll",
      handleScroll
    );

    return () =>
      window.removeEventListener(
        "scroll",
        handleScroll
      );
  }, []);

  // ==========================================================
  // CLOSE MOBILE MENU
  // ==========================================================

  const closeMobileMenu = () => {
    setMobileOpen(false);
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

  return (
    <motion.nav
      initial={{
        y: -80,
      }}
      animate={{
        y: 0,
      }}
      transition={{
        duration: 0.6,
      }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "backdrop-blur-xl bg-slate-950/80 border-b border-white/10 shadow-lg"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">

        {/* Logo */}

        <Link
          to="/"
          onClick={
            closeMobileMenu
          }
          className="flex items-center gap-3"
        >
          <motion.div
            whileHover={{
              rotate: 10,
              scale: 1.08,
            }}
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 shadow-lg"
          >
            <GraduationCap
              size={24}
              className="text-white"
            />
          </motion.div>

          <div>
            <h1 className="text-2xl font-black text-white">
              EduBridgeAI
            </h1>

            <p className="-mt-1 text-xs tracking-wide text-cyan-400">
              AI Admission Mentor
            </p>
          </div>
        </Link>

        {/* Desktop Menu */}

        <div className="hidden items-center gap-10 lg:flex">

          {/* FEATURES */}

          <a
            href="/#features"
            className="text-slate-300 transition hover:text-white"
          >
            Features
          </a>

          {/* PRICING */}

          <a
            href="/#pricing"
            className="text-slate-300 transition hover:text-white"
          >
            Pricing
          </a>

          {/* ABOUT */}

          <a
            href="/#about"
            className="text-slate-300 transition hover:text-white"
          >
            About
          </a>

          {/* CONTACT */}

          <button
            type="button"
            onClick={
              openSupportEmail
            }
            className="cursor-pointer text-slate-300 transition hover:text-white"
          >
            Contact
          </button>

        </div>

        {/* Desktop Buttons */}

        <div className="hidden items-center gap-4 lg:flex">

          <Link to="/login">
            <button className="rounded-xl px-5 py-2 font-medium text-slate-300 transition hover:text-white">
              Login
            </button>
          </Link>

          <Link to="/signup">
            <motion.button
              whileHover={{
                scale: 1.05,
              }}
              whileTap={{
                scale: 0.96,
              }}
              className="rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 px-6 py-3 font-semibold text-white shadow-xl transition"
            >
              Get Started
            </motion.button>
          </Link>

        </div>

        {/* Mobile Button */}

        <button
          type="button"
          onClick={() =>
            setMobileOpen(
              !mobileOpen
            )
          }
          className="text-white lg:hidden"
          aria-label={
            mobileOpen
              ? "Close menu"
              : "Open menu"
          }
        >
          {mobileOpen ? (
            <X size={28} />
          ) : (
            <Menu size={28} />
          )}
        </button>

      </div>

      {/* Mobile Menu */}

      {mobileOpen && (
        <motion.div
          initial={{
            opacity: 0,
            height: 0,
          }}
          animate={{
            opacity: 1,
            height: "auto",
          }}
          className="border-t border-white/10 bg-slate-950/95 backdrop-blur-xl lg:hidden"
        >
          <div className="flex flex-col gap-5 px-6 py-6">

            {/* FEATURES */}

            <a
              href="/#features"
              onClick={
                closeMobileMenu
              }
              className="text-slate-300 transition hover:text-white"
            >
              Features
            </a>

            {/* PRICING */}

            <a
              href="/#pricing"
              onClick={
                closeMobileMenu
              }
              className="text-slate-300 transition hover:text-white"
            >
              Pricing
            </a>

            {/* ABOUT */}

            <a
              href="/#about"
              onClick={
                closeMobileMenu
              }
              className="text-slate-300 transition hover:text-white"
            >
              About
            </a>

            {/* CONTACT */}

            <button
              type="button"
              onClick={() => {
                closeMobileMenu();
                openSupportEmail();
              }}
              className="text-left text-slate-300 transition hover:text-white"
            >
              Contact
            </button>

            {/* LOGIN */}

            <Link
              to="/login"
              onClick={
                closeMobileMenu
              }
            >
              <button className="w-full rounded-xl border border-white/10 py-3 text-white">
                Login
              </button>
            </Link>

            {/* GET STARTED */}

            <Link
              to="/signup"
              onClick={
                closeMobileMenu
              }
            >
              <button className="w-full rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 py-3 font-semibold text-white">
                Get Started
              </button>
            </Link>

          </div>
        </motion.div>
      )}

    </motion.nav>
  );
}