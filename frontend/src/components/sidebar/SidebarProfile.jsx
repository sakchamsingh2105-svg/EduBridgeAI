import { motion } from "framer-motion";
import {
  ArrowLeftOnRectangleIcon,
  CheckBadgeIcon,
} from "@heroicons/react/24/solid";
import { auth } from "../../firebase";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";

export default function SidebarProfile() {
  const navigate = useNavigate();

  async function logout() {
    await signOut(auth);
    navigate("/login");
  }

  const fullName =
    auth.currentUser?.displayName ||
    "Student";

  const email =
    auth.currentUser?.email ||
    "student@example.com";

  const avatar =
    fullName.charAt(0).toUpperCase();

  return (
    <div className="border-t border-slate-200 p-5 dark:border-slate-800">

      {/* User Card */}

      <motion.div
        whileHover={{
          scale: 1.02,
        }}
        className="
          relative
          overflow-hidden
          rounded-3xl

          border
          border-slate-200
          dark:border-slate-700

          bg-gradient-to-br
          from-white
          via-slate-50
          to-slate-100

          dark:from-slate-800
          dark:via-slate-900
          dark:to-slate-950

          p-5

          shadow-lg
        "
      >

        {/* Glow */}

        <div className="absolute -right-10 -top-10 h-24 w-24 rounded-full bg-blue-500/20 blur-3xl" />

        <div className="relative flex items-center gap-4">

          {/* Avatar */}

          <motion.div
            animate={{
              boxShadow: [
                "0 0 0px rgba(59,130,246,.2)",
                "0 0 30px rgba(59,130,246,.5)",
                "0 0 0px rgba(59,130,246,.2)",
              ],
            }}
            transition={{
              repeat: Infinity,
              duration: 3,
            }}
            className="
              flex
              h-14
              w-14
              items-center
              justify-center

              rounded-2xl

              bg-gradient-to-br
              from-cyan-400
              via-blue-500
              to-indigo-600

              text-xl
              font-black
              text-white
            "
          >
            {avatar}
          </motion.div>

          {/* User */}

          <div className="min-w-0 flex-1">

            <div className="flex items-center gap-2">

              <h3 className="truncate text-lg font-bold text-slate-900 dark:text-white">
                {fullName}
              </h3>

              <CheckBadgeIcon className="h-5 w-5 text-blue-500" />

            </div>

            <p className="truncate text-sm text-slate-500 dark:text-slate-400">
              {email}
            </p>

            <div className="mt-2 flex items-center gap-2">

              <span className="relative flex h-3 w-3">

                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75"></span>

                <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500"></span>

              </span>

              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-500">
                Online
              </span>

            </div>

          </div>

        </div>

      </motion.div>

      {/* Logout */}

      <motion.button
        whileHover={{
          scale: 1.03,
        }}
        whileTap={{
          scale: 0.97,
        }}
        onClick={logout}
        className="
          mt-5
          flex
          w-full
          items-center
          justify-center
          gap-3

          rounded-2xl

          bg-gradient-to-r
          from-red-500
          to-red-600

          py-4

          font-semibold
          text-white

          shadow-lg
          transition
          duration-300

          hover:shadow-red-500/30
        "
      >

        <ArrowLeftOnRectangleIcon className="h-5 w-5" />

        Logout

      </motion.button>

      {/* Version */}

      <p className="mt-5 text-center text-xs tracking-widest text-slate-400 dark:text-slate-500">
        EduBridgeAI • v1.0.0
      </p>

    </div>
  );
}