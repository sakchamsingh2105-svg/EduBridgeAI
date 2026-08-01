import { useState } from "react";

export default function FAQ() {
  const faqs = [
    {
      question: "What is EduBridgeAI?",
      answer:
        "EduBridgeAI is an AI-powered college admission platform that helps students improve essays, analyze resumes, compare universities, discover scholarships, prepare for interviews, and track admission progress.",
    },
    {
      question: "Is EduBridgeAI free?",
      answer:
        "Yes. Core features are available for free, with additional premium features planned for future releases.",
    },
    {
      question: "Which universities does EduBridgeAI support?",
      answer:
        "The platform is designed primarily for US universities, including Ivy League, Top 50 universities, and many other institutions worldwide.",
    },
    {
      question: "How accurate are the AI recommendations?",
      answer:
        "Recommendations are generated using your academic profile and AI analysis. They are intended to guide your decisions but should be considered alongside official university information.",
    },
    {
      question: "Can EduBridgeAI guarantee admission?",
      answer:
        "No. Admissions decisions depend on many factors. EduBridgeAI helps strengthen your application and improve your preparation, but it cannot guarantee admission.",
    },
  ];

  const [open, setOpen] = useState(null);

  return (
    <section className="py-24 bg-slate-100 dark:bg-slate-900">
      <div className="max-w-5xl mx-auto px-6">

        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h2>

          <p className="text-xl text-slate-600 dark:text-slate-300 mt-4">
            Everything you need to know about EduBridgeAI.
          </p>
        </div>

        <div className="space-y-5">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg overflow-hidden"
            >
              <button
                onClick={() =>
                  setOpen(open === index ? null : index)
                }
                className="w-full flex justify-between items-center px-8 py-6 text-left"
              >
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  {faq.question}
                </h3>

                <span className="text-3xl text-blue-600">
                  {open === index ? "−" : "+"}
                </span>
              </button>

              {open === index && (
                <div className="px-8 pb-6 leading-8 text-slate-700 dark:text-slate-300">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}