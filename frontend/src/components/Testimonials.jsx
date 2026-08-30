import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    name: "AI Essay Reviewer",
    university: "Application Writing Support",
    image: "📝",
    text:
      "Get structured AI feedback on your college essay, including storytelling, authenticity, writing quality, and overall admissions impact.",
  },
  {
    name: "Scholarship Finder",
    university: "Financial Aid Guidance",
    image: "💰",
    text:
      "Explore scholarship opportunities and receive personalized guidance based on your academic profile, intended major, and financial needs.",
  },
  {
    name: "AI Interview Coach",
    university: "Interview Preparation",
    image: "🎤",
    text:
      "Practice college admission interviews with AI-powered questions, responses, feedback, and preparation guidance.",
  },
];

export default function Testimonials() {
  return (
    <section className="bg-slate-950 py-32">

      <div className="mx-auto max-w-7xl px-8">

        {/* Heading */}

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center"
        >

          <h2 className="text-5xl font-black text-white">
            Built to Support Your Admission Journey
          </h2>

          <p className="mx-auto mt-6 max-w-3xl text-xl leading-9 text-slate-400">
            EduBridgeAI brings together practical AI-powered tools to help
            students prepare stronger college applications and navigate
            the admissions process with greater confidence.
          </p>

        </motion.div>

        {/* Cards */}

        <div className="mt-20 grid gap-8 lg:grid-cols-3">

          {testimonials.map((item, index) => (

            <motion.div
              key={item.name}
              initial={{
                opacity: 0,
                y: 40,
              }}
              whileInView={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                delay: index * 0.15,
              }}
              viewport={{ once: true }}
              whileHover={{
                y: -8,
                scale: 1.02,
              }}
              className="
                rounded-3xl
                border
                border-white/10
                bg-white/5
                p-8
                backdrop-blur-xl
                transition-all
                hover:border-cyan-500/40
                hover:shadow-[0_0_40px_rgba(6,182,212,.18)]
              "
            >

              {/* Quote */}

              <div className="mb-6 flex items-center justify-between">

                <Quote
                  size={36}
                  className="text-cyan-400"
                />

                <div className="flex">

                  {[1, 2, 3, 4, 5].map((star) => (

                    <Star
                      key={star}
                      size={18}
                      className="fill-yellow-400 text-yellow-400"
                    />

                  ))}

                </div>

              </div>

              {/* Description */}

              <p className="leading-8 text-slate-300 italic">

                "{item.text}"

              </p>

              {/* Divider */}

              <div className="my-8 h-px bg-white/10" />

              {/* Feature */}

              <div className="flex items-center gap-4">

                <div className="
                  flex
                  h-16
                  w-16
                  items-center
                  justify-center
                  rounded-full
                  bg-gradient-to-r
                  from-cyan-500
                  to-blue-600
                  text-3xl
                  shadow-lg
                ">

                  {item.image}

                </div>

                <div>

                  <h3 className="text-xl font-bold text-white">

                    {item.name}

                  </h3>

                  <p className="text-cyan-400">

                    {item.university}

                  </p>

                </div>

              </div>

            </motion.div>

          ))}

        </div>

      </div>

    </section>
  );
}