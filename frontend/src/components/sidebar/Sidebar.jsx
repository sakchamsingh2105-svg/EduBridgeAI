import { motion } from "framer-motion";

import SidebarLogo from "./SidebarLogo";
import SidebarTopBar from "./SidebarTopBar";
import SidebarNavigation from "./SidebarNavigation";
import SidebarProfile from "./SidebarProfile";

export default function Sidebar() {
  return (
    <motion.aside
      initial={{
        x: -80,
        opacity: 0,
      }}
      animate={{
        x: 0,
        opacity: 1,
      }}
      transition={{
        duration: 0.6,
        ease: "easeOut",
      }}
      className="
        fixed
        left-0
        top-0
        z-50

        flex
        h-screen
        w-72
        flex-col

        border-r
        border-slate-200
        dark:border-slate-800

        bg-white/95
        dark:bg-slate-950/95

        backdrop-blur-2xl

        shadow-[0_0_60px_rgba(0,0,0,.08)]
        dark:shadow-[0_0_80px_rgba(0,0,0,.45)]

        transition-colors
        duration-300
      "
    >
      {/* Logo */}

      <SidebarLogo />

      {/* Notifications + Theme */}

      <SidebarTopBar />

      {/* Navigation */}

      <div className="flex-1 overflow-y-auto">

        <SidebarNavigation />

      </div>

      {/* Profile */}

      <SidebarProfile />

    </motion.aside>
  );
}