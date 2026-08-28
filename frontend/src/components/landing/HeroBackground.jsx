import { motion } from "framer-motion";

export default function HeroBackground() {
  return (
    <div className="pointer-events-none absolute inset-0">
      {/* Main Background */}
      <div className="absolute inset-0 bg-[#020617]" />

      {/* Animated Grid */}
      <div
        className="absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage: `
          linear-gradient(to right,#ffffff 1px,transparent 1px),
          linear-gradient(to bottom,#ffffff 1px,transparent 1px)
          `,
          backgroundSize: "50px 50px",
        }}
      />

      {/* Left Glow */}
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          x: [0, 30, 0],
          y: [0, 20, 0],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute -left-48 -top-48 h-[600px] w-[600px] rounded-full bg-blue-600/30 blur-[180px]"
      />

      {/* Right Glow */}
      <motion.div
        animate={{
          scale: [1, 1.3, 1],
          x: [0, -40, 0],
          y: [0, 30, 0],
        }}
        transition={{
          duration: 14,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute -right-56 top-20 h-[650px] w-[650px] rounded-full bg-violet-600/20 blur-[200px]"
      />

      {/* Bottom Cyan Glow */}
      <motion.div
        animate={{
          scale: [1, 1.15, 1],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
        }}
        className="absolute bottom-[-250px] left-1/2 h-[550px] w-[550px] -translate-x-1/2 rounded-full bg-cyan-500/20 blur-[180px]"
      />
    </div>
  );
}