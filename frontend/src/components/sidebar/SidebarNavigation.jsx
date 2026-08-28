import { motion } from "framer-motion";
import SidebarMenuItem from "./SidebarMenuItem";
import sidebarMenu from "./sidebarMenu";

export default function SidebarNavigation() {
  return (
    <nav className="flex-1 overflow-y-auto px-4 py-2">

      {sidebarMenu.map((section, sectionIndex) => (

        <motion.div
          key={section.section}
          initial={{
            opacity: 0,
            x: -20,
          }}
          animate={{
            opacity: 1,
            x: 0,
          }}
          transition={{
            delay: sectionIndex * 0.08,
          }}
          className="mb-8"
        >

          {/* Section Title */}

          <h3
            className="
              mb-3
              px-3
              text-xs
              font-bold
              uppercase
              tracking-[0.25em]

              text-slate-400
              dark:text-slate-500
            "
          >
            {section.section}
          </h3>

          {/* Menu Items */}

          <div className="space-y-2">

            {section.items.map((item) => (

              <SidebarMenuItem
                key={item.title}
                item={item}
              />

            ))}

          </div>

        </motion.div>

      ))}

    </nav>
  );
}