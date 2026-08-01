export default function Stats() {
  const stats = [
    {
      number: "10+",
      title: "AI Tools",
      description: "Everything needed for your college application.",
    },
    {
      number: "500+",
      title: "Universities",
      description: "Explore universities across the world.",
    },
    {
      number: "1000+",
      title: "Scholarships",
      description: "Find funding opportunities matched to your profile.",
    },
    {
      number: "24/7",
      title: "AI Mentor",
      description: "Get instant guidance whenever you need it.",
    },
  ];

  return (
    <section className="bg-white dark:bg-slate-950 py-20 transition-colors">

      <div className="max-w-7xl mx-auto px-6">

        <div className="text-center mb-16">

          <h2 className="text-4xl font-bold text-slate-900 dark:text-white">
            Trusted AI Platform for College Admissions
          </h2>

          <p className="text-slate-600 dark:text-slate-300 text-lg mt-4 max-w-3xl mx-auto">
            EduBridgeAI combines multiple AI-powered tools into one platform,
            helping students build stronger applications and make smarter
            admission decisions.
          </p>

        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">

          {stats.map((item, index) => (
            <div
              key={index}
              className="bg-slate-50 dark:bg-slate-800 rounded-3xl shadow-lg hover:shadow-2xl transition duration-300 p-8 text-center"
            >
              <h3 className="text-5xl font-extrabold text-blue-700 dark:text-blue-400">
                {item.number}
              </h3>

              <h4 className="text-2xl font-bold text-slate-900 dark:text-white mt-5">
                {item.title}
              </h4>

              <p className="text-slate-600 dark:text-slate-300 mt-4 leading-7">
                {item.description}
              </p>
            </div>
          ))}

        </div>

      </div>

    </section>
  );
}