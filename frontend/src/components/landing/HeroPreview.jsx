import { motion } from "framer-motion";

export default function HeroPreview() {
  return (
    <motion.div
      animate={{ y: [-12, 12, -12] }}
      transition={{
        repeat: Infinity,
        duration: 5,
      }}
      className="w-full max-w-lg rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl shadow-2xl"
    >

      <div className="mb-8 flex items-center justify-between">

        <h2 className="text-2xl font-bold text-white">
          EduBridgeAI Dashboard
        </h2>

        <span className="rounded-full bg-green-500/20 px-3 py-1 text-sm text-green-400">
          Online
        </span>

      </div>

      <Card title="Resume Score" value="95%" />

      <Card title="Essay Rating" value="A+" />

      <Card title="Admission Score" value="91/100" />

      <Card title="Scholarships Found" value="26" />

    </motion.div>
  );
}

function Card({ title, value }) {
  return (
    <div className="mb-5 rounded-2xl bg-white/5 p-5">

      <p className="text-slate-400">
        {title}
      </p>

      <h3 className="mt-2 text-3xl font-bold text-white">
        {value}
      </h3>

    </div>
  );
}