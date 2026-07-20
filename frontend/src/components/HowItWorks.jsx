export default function HowItWorks() {
  const steps = [
    {
      icon: "👤",
      title: "Create Your Profile",
      description:
        "Enter your academic details, SAT score, extracurricular activities, and dream universities.",
    },
    {
      icon: "🤖",
      title: "Use AI Tools",
      description:
        "Analyze essays, improve your resume, compare universities, find scholarships, and practice interviews.",
    },
    {
      icon: "📊",
      title: "Track Progress",
      description:
        "Monitor your admission readiness score, application progress, deadlines, and weekly activity.",
    },
    {
      icon: "🎓",
      title: "Apply with Confidence",
      description:
        "Receive personalized recommendations and submit stronger applications to your dream universities.",
    },
  ];

  return (
    <section className="bg-slate-100 py-24">

      <div className="max-w-7xl mx-auto px-6">

        <div className="text-center mb-20">

          <h2 className="text-5xl font-bold">
            How EduBridgeAI Works
          </h2>

          <p className="text-gray-600 text-xl mt-5 max-w-3xl mx-auto">
            Four simple steps to build a stronger college application using AI.
          </p>

        </div>

        <div className="grid lg:grid-cols-4 md:grid-cols-2 gap-8">

          {steps.map((step, index) => (

            <div
              key={index}
              className="bg-white rounded-3xl shadow-xl p-8 text-center hover:-translate-y-2 hover:shadow-2xl transition duration-300"
            >

              <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center text-4xl mx-auto">

                {step.icon}

              </div>

              <h3 className="text-2xl font-bold mt-8">

                {step.title}

              </h3>

              <p className="text-gray-600 mt-5 leading-8">

                {step.description}

              </p>

            </div>

          ))}

        </div>

      </div>

    </section>
  );
}