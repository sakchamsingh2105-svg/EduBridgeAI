import { Link, useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import { signOut } from "firebase/auth";

export default function Dashboard() {
  const navigate = useNavigate();
  const user = auth.currentUser;

  const logout = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Navbar */}

      <div className="bg-blue-700 text-white p-5 flex justify-between items-center shadow-lg">

        <h1 className="text-3xl font-bold">
          EduBridgeAI
        </h1>

        <button
          onClick={logout}
          className="bg-red-500 px-5 py-2 rounded-lg hover:bg-red-600"
        >
          Logout
        </button>

      </div>

      {/* Main Content */}

      <div className="max-w-6xl mx-auto p-8">

        {/* User Card */}

        <div className="bg-white rounded-xl shadow-lg p-8">

          <div className="flex items-center gap-6">

            <img
              src={user?.photoURL}
              alt="Profile"
              className="w-24 h-24 rounded-full border-4 border-blue-600"
            />

            <div>

              <h2 className="text-3xl font-bold">
                Welcome, {user?.displayName}
              </h2>

              <p className="text-gray-600 mt-2">
                {user?.email}
              </p>

            </div>

          </div>

        </div>

        {/* Progress */}

        <div className="bg-white rounded-xl shadow-lg mt-8 p-6">

          <h2 className="text-2xl font-bold mb-4">
            📊 Your Progress
          </h2>

          <ul className="space-y-2 text-lg">

            <li>✅ Google Login Completed</li>

            <li>✅ Dashboard Ready</li>

            <li>✅ AI Chat Ready</li>

            <li>⬜ Essay Uploaded</li>

            <li>⬜ Resume Uploaded</li>

            <li>⬜ Dream Universities Added</li>

          </ul>

        </div>

        {/* Quick Actions */}

        <h2 className="text-3xl font-bold mt-10 mb-6">
          🚀 Quick Actions
        </h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

          {/* AI Mentor */}

          <Link to="/chat">

            <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-2xl cursor-pointer">

              <h3 className="text-xl font-bold">
                🤖 AI Mentor
              </h3>

              <p className="mt-3 text-gray-600">
                Ask questions and learn with AI.
              </p>

            </div>

          </Link>

          {/* Essay Review */}

          <Link to="/essay-review">

            <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-2xl cursor-pointer">

              <h3 className="text-xl font-bold">
                📝 Essay Review
              </h3>

              <p className="mt-3 text-gray-600">
                Get AI feedback on your college essays.
              </p>

            </div>

          </Link>

          {/* College Matcher */}

          <div className="bg-white p-6 rounded-xl shadow-lg">

            <h3 className="text-xl font-bold">
              🎓 College Matcher
            </h3>

            <p className="mt-3 text-gray-600">
              Coming Soon
            </p>

          </div>

          {/* Scholarships */}

          <div className="bg-white p-6 rounded-xl shadow-lg">

            <h3 className="text-xl font-bold">
              💰 Scholarship Finder
            </h3>

            <p className="mt-3 text-gray-600">
              Coming Soon
            </p>

          </div>

          {/* Resume */}

          <div className="bg-white p-6 rounded-xl shadow-lg">

            <h3 className="text-xl font-bold">
              📄 Resume Analyzer
            </h3>

            <p className="mt-3 text-gray-600">
              Coming Soon
            </p>

          </div>

          {/* Interview */}

          <div className="bg-white p-6 rounded-xl shadow-lg">

            <h3 className="text-xl font-bold">
              🎤 Interview Coach
            </h3>

            <p className="mt-3 text-gray-600">
              Coming Soon
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}