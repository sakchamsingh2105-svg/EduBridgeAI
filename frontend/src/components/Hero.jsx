import { Link } from "react-router-dom";

function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-blue-700 via-indigo-700 to-purple-700 text-white">

      {/* Background Decorations */}

      <div className="absolute -top-24 -left-24 w-72 h-72 bg-blue-400 rounded-full blur-3xl opacity-20"></div>

      <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-500 rounded-full blur-3xl opacity-20"></div>

      <div className="max-w-7xl mx-auto px-6 py-24 lg:py-32">

        <div className="grid lg:grid-cols-2 gap-16 items-center">

          {/* Left Side */}

          <div>

            <span className="inline-flex items-center bg-white/20 px-4 py-2 rounded-full text-sm font-semibold backdrop-blur-md">

              🚀 AI Powered College Admissions Platform

            </span>

            <h1 className="mt-8 text-5xl lg:text-7xl font-extrabold leading-tight">

              Get Into Your

              <span className="block text-yellow-300">

                Dream University

              </span>

            </h1>

            <p className="mt-8 text-xl text-blue-100 leading-9">

              EduBridgeAI helps students strengthen every part of their college
              application with AI-powered essay reviews, resume analysis,
              scholarship discovery, university comparison, interview practice,
              and personalized admission guidance—all in one platform.

            </p>

            <div className="flex flex-wrap gap-5 mt-10">

              <Link
                to="/signup"
                className="bg-white text-blue-700 font-bold px-8 py-4 rounded-2xl shadow-lg hover:scale-105 transition"
              >
                🚀 Get Started Free
              </Link>

              <Link
                to="/login"
                className="border-2 border-white px-8 py-4 rounded-2xl font-bold hover:bg-white hover:text-blue-700 transition"
              >
                Login
              </Link>

            </div>

            {/* Quick Stats */}

            <div className="grid grid-cols-3 gap-6 mt-16">

              <div>

                <h2 className="text-4xl font-bold">

                  10+

                </h2>

                <p className="text-blue-100">

                  AI Tools

                </p>

              </div>

              <div>

                <h2 className="text-4xl font-bold">

                  500+

                </h2>

                <p className="text-blue-100">

                  Universities

                </p>

              </div>

              <div>

                <h2 className="text-4xl font-bold">

                  24/7

                </h2>

                <p className="text-blue-100">

                  AI Mentor

                </p>

              </div>

            </div>

          </div>

          {/* Right Side */}

          <div className="relative">

            <div className="bg-white rounded-3xl shadow-2xl p-8 text-gray-800">

              <h2 className="text-3xl font-bold text-blue-700">

                🎓 Admission Dashboard

              </h2>

              <div className="mt-8 space-y-5">

                <div className="flex justify-between">

                  <span>Essay Score</span>

                  <span className="font-bold text-green-600">94%</span>

                </div>

                <div className="w-full bg-gray-200 rounded-full h-3">

                  <div className="bg-green-500 h-3 rounded-full w-[94%]"></div>

                </div>

                <div className="flex justify-between">

                  <span>Resume Score</span>

                  <span className="font-bold text-blue-600">91%</span>

                </div>

                <div className="w-full bg-gray-200 rounded-full h-3">

                  <div className="bg-blue-500 h-3 rounded-full w-[91%]"></div>

                </div>

                <div className="flex justify-between">

                  <span>Admission Readiness</span>

                  <span className="font-bold text-purple-600">89%</span>

                </div>

                <div className="w-full bg-gray-200 rounded-full h-3">

                  <div className="bg-purple-500 h-3 rounded-full w-[89%]"></div>

                </div>

              </div>

              <div className="mt-10 bg-blue-50 rounded-2xl p-5">

                <h3 className="font-bold text-blue-700">

                  🤖 AI Recommendation

                </h3>

                <p className="mt-3 text-gray-700">

                  Improve your SAT score by 80 points and complete two more
                  essay reviews to significantly strengthen your application.

                </p>

              </div>

            </div>

          </div>

        </div>

      </div>

    </section>
  );
}

export default Hero;