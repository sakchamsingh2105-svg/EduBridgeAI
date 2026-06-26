import { Link } from "react-router-dom";

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-4xl font-bold text-blue-700">
        Welcome to EduBridgeAI Dashboard 👋
      </h1>

      <p className="mt-4 text-lg">
        Your AI Teacher is ready to help you learn.
      </p>

      <Link to="/chat">
        <button className="mt-8 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">
          Talk to AI Teacher
        </button>
      </Link>
    </div>
  );
}