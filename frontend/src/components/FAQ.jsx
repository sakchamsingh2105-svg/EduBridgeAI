import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Minus,
  HelpCircle,
} from "lucide-react";

const faqs = [
  {
    question: "What is EduBridgeAI?",
    answer:
      "EduBridgeAI is an AI-powered college admissions platform that helps students review essays, optimize resumes, discover scholarships, compare universities, prepare for interviews, and track every stage of the application journey.",
  },
  {
    question: "Is EduBridgeAI free?",
    answer:
      "Yes. Core AI tools are completely free. Premium features and advanced analytics may be introduced in future versions.",
  },
  {
    question: "Which universities are supported?",
    answer:
      "EduBridgeAI primarily focuses on US universities including Ivy League schools, Top 100 institutions, and many international universities.",
  },
  {
    question: "How accurate are the AI recommendations?",
    answer:
      "Recommendations are generated using your academic profile, extracurriculars, and AI analysis. They are designed to guide your decisions but should always be combined with official university information.",
  },
  {
    question: "Can EduBridgeAI guarantee admission?",
    answer:
      "No. Admission decisions depend on universities. EduBridgeAI strengthens your application and improves your preparation but cannot guarantee admission.",
  },
];

export default function FAQ() {
  const [open, setOpen] = useState(0);

  return (
    <section className="bg-slate-950 py-32">

      <div className="mx-auto max-w-5xl px-8">

        {/* Heading */}

        <motion.div
          initial={{
            opacity: 0,
            y: 30,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: .6,
          }}
          viewport={{ once: true }}
          className="text-center"
        >

          <div className="mb-6 flex justify-center">

            <div className="rounded-full bg-cyan-500/10 p-4">

              <HelpCircle
                className="text-cyan-400"
                size={34}
              />

            </div>

          </div>

          <h2 className="text-5xl font-black text-white">

            Frequently Asked Questions

          </h2>

          <p className="mt-6 text-xl leading-9 text-slate-400">

            Everything you need to know about EduBridgeAI.

          </p>

        </motion.div>

        {/* FAQ */}

        <div className="mt-20 space-y-6">

          {faqs.map((faq, index) => (

            <motion.div
              key={faq.question}
              initial={{
                opacity: 0,
                y: 30,
              }}
              whileInView={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                delay: index * .08,
              }}
              viewport={{ once: true }}
              className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl"
            >

              <button
                onClick={() =>
                  setOpen(open === index ? null : index)
                }
                className="flex w-full items-center justify-between px-8 py-7 text-left"
              >

                <h3 className="text-xl font-bold text-white">

                  {faq.question}

                </h3>

                <div className="rounded-xl bg-white/10 p-2">

                  {open === index ? (

                    <Minus
                      size={20}
                      className="text-cyan-400"
                    />

                  ) : (

                    <Plus
                      size={20}
                      className="text-cyan-400"
                    />

                  )}

                </div>

              </button>

              <AnimatePresence>

                {open === index && (

                  <motion.div
                    initial={{
                      height: 0,
                      opacity: 0,
                    }}
                    animate={{
                      height: "auto",
                      opacity: 1,
                    }}
                    exit={{
                      height: 0,
                      opacity: 0,
                    }}
                    transition={{
                      duration: .3,
                    }}
                  >

                    <div className="border-t border-white/10 px-8 py-6 leading-8 text-slate-400">

                      {faq.answer}

                    </div>

                  </motion.div>

                )}

              </AnimatePresence>

            </motion.div>

          ))}

        </div>

      </div>

    </section>
  );
}