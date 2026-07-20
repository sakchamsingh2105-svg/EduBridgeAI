import { Link } from "react-router-dom";

export default function CTA() {
  return (
    <section className="py-24 bg-gradient-to-r from-blue-700 to-indigo-700 text-white">

      <div className="max-w-5xl mx-auto text-center px-6">

        <h2 className="text-6xl font-bold">
          Ready to Build Your Dream College Application?
        </h2>

        <p className="text-xl mt-8 text-blue-100 leading-8">
          Join EduBridgeAI today and use AI-powered tools to improve every part
          of your college application.
        </p>

        <Link
          to="/signup"
          className="inline-block mt-12 bg-white text-blue-700 px-10 py-5 rounded-2xl font-bold text-xl hover:scale-105 transition"
        >
          🚀 Start Free Today
        </Link>

      </div>

    </section>
  );
}