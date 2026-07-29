import SectionCard from "./SectionCard";
import InputField from "./InputField";

export default function DreamUniversities({
  profile,
  handleChange,
}) {
  return (
    <SectionCard
      icon="🏛"
      title="Dream Universities"
      subtitle="These universities will be prioritized by EduBridgeAI."
    >
      <div className="space-y-6">

        <InputField
          label="Dream University #1"
          value={profile.dreamUniversity || ""}
          placeholder="Harvard University"
          onChange={(e) =>
            handleChange("dreamUniversity", e.target.value)
          }
        />

        <InputField
          label="Dream University #2"
          value={profile.dreamUniversity2 || ""}
          placeholder="Stanford University"
          onChange={(e) =>
            handleChange("dreamUniversity2", e.target.value)
          }
        />

        <InputField
          label="Dream University #3"
          value={profile.dreamUniversity3 || ""}
          placeholder="MIT"
          onChange={(e) =>
            handleChange("dreamUniversity3", e.target.value)
          }
        />

        <InputField
          label="Dream Country"
          value={profile.studyCountry || ""}
          placeholder="United States"
          onChange={(e) =>
            handleChange("studyCountry", e.target.value)
          }
        />

      </div>

      <div className="mt-8 rounded-2xl bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900 p-5">

        <h3 className="font-semibold text-indigo-700 dark:text-indigo-400">
          🎯 Personalized Recommendations
        </h3>

        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
          These preferences are used by the College Recommendation,
          Admission Predictor and Scholarship Finder to personalize
          your results.
        </p>

      </div>

    </SectionCard>
  );
}