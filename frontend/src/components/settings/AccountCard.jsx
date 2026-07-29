import { auth } from "../../firebase";
import SectionCard from "./SectionCard";

export default function AccountCard() {
  const user = auth.currentUser;

  return (
    <SectionCard
      icon="👤"
      title="Account"
      subtitle="Your EduBridgeAI account information"
    >
      <div className="flex items-center gap-6">

        <div
          className="
            w-20
            h-20
            rounded-full
            bg-gradient-to-br
            from-blue-500
            to-indigo-600
            flex
            items-center
            justify-center
            text-3xl
            font-bold
            text-white
            shadow-lg
          "
        >
          {user?.email?.charAt(0).toUpperCase() || "U"}
        </div>

        <div className="flex-1">

          <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
            {user?.displayName || "Student"}
          </h3>

          <p className="mt-1 text-slate-500 dark:text-slate-400">
            {user?.email}
          </p>

          <div className="mt-5 flex gap-3 flex-wrap">

            <span className="px-4 py-2 rounded-full bg-green-100 text-green-700 font-medium">
              ✓ Verified
            </span>

            <span className="px-4 py-2 rounded-full bg-blue-100 text-blue-700 font-medium">
              Free Plan
            </span>

          </div>

        </div>

      </div>

      {/* Divider */}

      <div className="my-8 border-t border-slate-200 dark:border-slate-700" />

      {/* Account Info */}

      <div className="grid md:grid-cols-2 gap-6">

        <InfoCard
          label="Account Created"
          value="Recently"
        />

        <InfoCard
          label="Authentication"
          value="Firebase Authentication"
        />

        <InfoCard
          label="Status"
          value="Active"
        />

        <InfoCard
          label="Platform"
          value="EduBridgeAI"
        />

      </div>

    </SectionCard>
  );
}

function InfoCard({ label, value }) {
  return (
    <div className="rounded-2xl bg-slate-100 dark:bg-slate-800 p-5">

      <p className="text-sm text-slate-500 dark:text-slate-400">
        {label}
      </p>

      <h4 className="mt-2 font-semibold text-slate-900 dark:text-white">
        {value}
      </h4>

    </div>
  );
}