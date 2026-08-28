import { motion } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import { ChevronRight } from "lucide-react";

export default function SidebarMenuItem({ item }) {
  const navigate = useNavigate();
  const location = useLocation();

  const active = location.pathname === item.path;

  const Icon = item.icon;

  return (
    <motion.button
      whileHover={{
        x: 6,
        scale: 1.02,
      }}
      whileTap={{
        scale: 0.98,
      }}
      transition={{
        duration: 0.18,
      }}
      onClick={() => navigate(item.path)}
      className={`
        relative
        w-full
        flex
        items-center
        justify-between
        rounded-2xl
        px-5
        py-4
        transition-all
        duration-300
        overflow-hidden

        ${
          active
            ? `
              bg-gradient-to-r
              from-blue-600
              via-indigo-600
              to-violet-600

              text-white

              shadow-[0_10px_35px_rgba(37,99,235,.35)]
            `
            : `
              text-slate-600
              dark:text-slate-300

              hover:bg-slate-100
              dark:hover:bg-slate-800/70
            `
        }
      `}
    >
      {/* Active glow */}

      {active && (
        <motion.div
          layoutId="sidebar-active"
          className="
            absolute
            left-0
            top-0
            h-full
            w-1.5
            rounded-r-full
            bg-cyan-300
          "
        />
      )}

      <div className="flex items-center gap-4">

        <div
          className={`
            flex
            h-11
            w-11
            items-center
            justify-center
            rounded-xl

            ${
              active
                ? "bg-white/20"
                : "bg-slate-200 dark:bg-slate-700"
            }
          `}
        >
          <Icon className="h-5 w-5" />
        </div>

        <span className="text-[15px] font-semibold">
          {item.title}
        </span>

      </div>

      <ChevronRight
        size={18}
        className={`
          transition-all
          duration-300

          ${
            active
              ? "translate-x-0 opacity-100"
              : "translate-x-2 opacity-0 group-hover:translate-x-0"
          }
        `}
      />

    </motion.button>
  );
}