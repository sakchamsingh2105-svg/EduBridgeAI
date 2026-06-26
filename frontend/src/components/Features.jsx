function Features() {
  return (
    <section className="py-20 px-6 bg-white">
      <h2 className="text-4xl font-bold text-center mb-12">
        Why Choose EduBridgeAI?
      </h2>

      <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">

        <div className="p-6 rounded-xl shadow-lg">
          <h3 className="text-2xl font-semibold mb-3">
            📝 Essay Review
          </h3>
          <p className="text-gray-600">
            Get AI-powered feedback on your college essays and improve your chances of admission.
          </p>
        </div>

        <div className="p-6 rounded-xl shadow-lg">
          <h3 className="text-2xl font-semibold mb-3">
            🎓 College Matching
          </h3>
          <p className="text-gray-600">
            Discover universities that best fit your academic profile and goals.
          </p>
        </div>

        <div className="p-6 rounded-xl shadow-lg">
          <h3 className="text-2xl font-semibold mb-3">
            💰 Scholarships
          </h3>
          <p className="text-gray-600">
            Find scholarships tailored to your achievements and financial needs.
          </p>
        </div>

      </div>
    </section>
  );
}

export default Features;