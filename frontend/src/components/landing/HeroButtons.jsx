import { useNavigate } from "react-router-dom";

export default function HeroButtons() {
  const navigate = useNavigate();

  return (
    <div className="mt-10 flex flex-wrap gap-5">
      <button
        onClick={() => navigate("/signup")}
        className="rounded-xl bg-blue-600 px-8 py-4 font-semibold text-white transition hover:-translate-y-1 hover:bg-blue-500"
      >
        🚀 Get Started Free
      </button>

      <button
        onClick={() =>
          document
            .getElementById("features")
            ?.scrollIntoView({ behavior: "smooth" })
        }
        className="rounded-xl border border-white/20 bg-white/5 px-8 py-4 font-semibold text-white backdrop-blur transition hover:bg-white/10"
      >
        ▶ Explore Features
      </button>
    </div>
  );
}