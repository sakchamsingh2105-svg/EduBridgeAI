import { Link } from "react-router-dom";
import {
  BellAlertIcon,
  PencilSquareIcon,
} from "@heroicons/react/24/outline";

export default function DashboardHeader({ dashboard }) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-10">

      {/* Left */}
      <div>

        <h1 className="text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 dark:text-white">

          Welcome back,
          <span className="text-blue-600 dark:text-blue-400">
            {" "}
            {dashboard?.profile?.fullName || "Student"}
          </span>
          👋

        </h1>

        <p className="mt-3 text-lg text-slate-600 dark:text-slate-400">
          Here's everything happening with your college admission journey.
        </p>

      </div>

      {/* Right */}

      <div className="flex items-center gap-4">

        <Link
          to="/notifications"
          className="
            relative
            flex
            h-12
            w-12
            items-center
            justify-center
            rounded-2xl
            bg-white
            dark:bg-slate-900
            border
            border-slate-200
            dark:border-slate-700
            shadow-sm
            hover:shadow-lg
            transition
          "
        >

          <BellAlertIcon className="h-6 w-6" />

          <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-red-500"></span>

        </Link>

        <Link
          to="/profile"
          className="
            inline-flex
            items-center
            gap-2
            rounded-2xl
            bg-blue-600
            px-5
            py-3
            font-semibold
            text-white
            shadow-lg
            hover:bg-blue-700
            transition
          "
        >

          <PencilSquareIcon className="h-5 w-5" />

          Edit Profile

        </Link>

      </div>

    </div>
  );
}