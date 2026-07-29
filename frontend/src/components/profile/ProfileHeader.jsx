import { auth } from "../../firebase";

export default function ProfileHeader() {
  const user = auth.currentUser;

  return (
    <div className="flex justify-between items-center mb-10">

      <div>

        <h1 className="text-5xl font-bold text-slate-900 dark:text-white">

          👤 Profile

        </h1>

        <p className="text-slate-500 dark:text-slate-400 mt-3">

          Keep your profile updated for better AI recommendations.

        </p>

      </div>

      <div className="flex items-center gap-4">

        <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center text-white text-2xl font-bold">

          {user?.email?.charAt(0).toUpperCase() || "U"}

        </div>

        <div>

          <h3 className="font-bold text-lg dark:text-white">

            {user?.displayName || "Student"}

          </h3>

          <p className="text-slate-500 dark:text-slate-400">

            {user?.email}

          </p>

        </div>

      </div>

    </div>
  );
}