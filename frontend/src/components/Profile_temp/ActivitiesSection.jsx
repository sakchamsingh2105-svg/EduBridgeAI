import SectionCard from "./SectionCard";

export default function ActivitiesSection({
  profile,
  handleChange,
}) {
  return (
    <SectionCard
      icon="🏆"
      title="Extracurricular Activities"
      subtitle="Tell universities what makes you unique."
    >
      <div className="space-y-6">

        <ActivityField
          label="Activity 1"
          placeholder="Debate Club President"
          value={profile.activity1 || ""}
          onChange={(e) =>
            handleChange("activity1", e.target.value)
          }
        />

        <ActivityField
          label="Activity 2"
          placeholder="Robotics Team"
          value={profile.activity2 || ""}
          onChange={(e) =>
            handleChange("activity2", e.target.value)
          }
        />

        <ActivityField
          label="Activity 3"
          placeholder="Research Project"
          value={profile.activity3 || ""}
          onChange={(e) =>
            handleChange("activity3", e.target.value)
          }
        />

        <ActivityField
          label="Activity 4"
          placeholder="Community Service"
          value={profile.activity4 || ""}
          onChange={(e) =>
            handleChange("activity4", e.target.value)
          }
        />

      </div>

      <div className="mt-8 rounded-2xl bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900 p-5">

        <h3 className="font-semibold text-green-700 dark:text-green-400">
          ⭐ Strong Applications
        </h3>

        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
          Universities value leadership, research, volunteering,
          entrepreneurship, sports, music and other meaningful
          extracurricular involvement.
        </p>

      </div>

    </SectionCard>
  );
}

function ActivityField({
  label,
  value,
  onChange,
  placeholder,
}) {
  return (
    <div>

      <label className="block mb-2 font-semibold text-slate-700 dark:text-slate-300">
        {label}
      </label>

      <textarea
        rows={3}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="
          w-full
          rounded-xl
          border
          border-slate-300
          dark:border-slate-700
          bg-white
          dark:bg-slate-800
          px-4
          py-3
          resize-none
          outline-none
          focus:ring-2
          focus:ring-blue-500
        "
      />

    </div>
  );
}