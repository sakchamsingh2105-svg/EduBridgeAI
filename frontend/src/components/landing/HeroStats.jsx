import { motion } from "framer-motion";

export default function HeroStats() {
  const stats = [
    { value: "1000+", label: "Students" },
    { value: "25+", label: "AI Features" },
    { value: "95%", label: "Accuracy" },
    { value: "24/7", label: "Support" },
  ];

  return (
    <div className="mt-14 grid grid-cols-2 gap-8 md:grid-cols-4">
      {stats.map((item, index) => (
        <motion.div
          key={item.label}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <h2 className="text-3xl font-bold text-white">
            {item.value}
          </h2>

          <p className="mt-2 text-slate-400">
            {item.label}
          </p>
        </motion.div>
      ))}
    </div>
  );
}