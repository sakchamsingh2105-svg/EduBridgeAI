import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";

export default function CTA() {
  return (
    <section className="relative overflow-hidden bg-slate-950 py-32">

      {/* Background Glow */}

      <div className="absolute left-1/2 top-1/2 h-[700px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-600/20 blur-[180px]" />

      <div className="relative mx-auto max-w-6xl px-8">

        <motion.div
          initial={{
            opacity: 0,
            y: 40,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: .7,
          }}
          viewport={{
            once: true,
          }}
          className="rounded-[40px] border border-white/10 bg-white/5 p-16 text-center backdrop-blur-2xl"
        >

          <div className="mb-8 flex justify-center">

            <div className="rounded-full bg-cyan-500/10 p-4">

              <Sparkles
                className="text-cyan-400"
                size={36}
              />

            </div>

          </div>

          <h2 className="text-5xl font-black leading-tight text-white lg:text-6xl">

            Ready to Build Your

            <span className="block bg-gradient-to-r from-cyan-400 via-blue-400 to-violet-500 bg-clip-text text-transparent">

              Dream College Application?

            </span>

          </h2>

          <p className="mx-auto mt-8 max-w-3xl text-xl leading-9 text-slate-300">

            Join thousands of students using EduBridgeAI to review essays,
            optimize resumes, discover scholarships, and maximize admission
            success with AI.

          </p>

          <div className="mt-12 flex flex-wrap justify-center gap-5">

            <Link to="/signup">

              <motion.button
                whileHover={{
                  scale: 1.05,
                }}
                whileTap={{
                  scale: .97,
                }}
                className="flex items-center rounded-2xl bg-blue-600 px-10 py-5 text-xl font-bold text-white shadow-xl transition hover:bg-blue-500"
              >

                Get Started Free

                <ArrowRight
                  className="ml-3"
                  size={22}
                />

              </motion.button>

            </Link>

            <Link to="/login">

              <motion.button
                whileHover={{
                  scale: 1.05,
                }}
                whileTap={{
                  scale: .97,
                }}
                className="rounded-2xl border border-white/20 bg-white/5 px-10 py-5 text-xl font-bold text-white backdrop-blur-xl hover:bg-white/10"
              >

                Login

              </motion.button>

            </Link>

          </div>

        </motion.div>

      </div>

    </section>
  );
}