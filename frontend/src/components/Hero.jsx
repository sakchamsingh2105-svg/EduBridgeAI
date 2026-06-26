function Hero() {
  return (
    <section className="flex flex-col items-center justify-center text-center py-24 px-6">
      <h1 className="text-5xl font-bold text-gray-900 mb-6">
        Your AI College Admission Mentor
      </h1>

      <p className="text-xl text-gray-600 max-w-2xl mb-8">
        Get personalized college recommendations, AI-powered essay reviews,
        scholarship opportunities, and application guidance—all in one place.
      </p>

      <div className="flex gap-4">
        <button className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">
          Get Started
        </button>

        <button className="border border-blue-600 text-blue-600 px-6 py-3 rounded-lg hover:bg-blue-50">
          Learn More
        </button>
      </div>
    </section>
  );
}

export default Hero;