import SectionCard from "./SectionCard";
import InputField from "./InputField";

export default function TestScores({
  profile,
  handleChange,
}) {
  return (
    <SectionCard
      icon="📊"
      title="Standardized Test Scores"
      subtitle="These scores help generate more accurate college recommendations."
    >

      <div className="grid md:grid-cols-2 gap-6">

        <InputField
          label="SAT Score"
          type="number"
          value={profile.sat || ""}
          placeholder="1500"
          onChange={(e) =>
            handleChange("sat", e.target.value)
          }
        />

        <InputField
          label="ACT Score"
          type="number"
          value={profile.act || ""}
          placeholder="34"
          onChange={(e) =>
            handleChange("act", e.target.value)
          }
        />

        <InputField
          label="IELTS"
          value={profile.ielts || ""}
          placeholder="8.0"
          onChange={(e) =>
            handleChange("ielts", e.target.value)
          }
        />

        <InputField
          label="TOEFL"
          value={profile.toefl || ""}
          placeholder="110"
          onChange={(e) =>
            handleChange("toefl", e.target.value)
          }
        />

        <InputField
          label="Duolingo English Test"
          value={profile.duolingo || ""}
          placeholder="145"
          onChange={(e) =>
            handleChange("duolingo", e.target.value)
          }
        />

        <InputField
          label="AP Exams"
          value={profile.ap || ""}
          placeholder="AP Calculus, AP Physics..."
          onChange={(e) =>
            handleChange("ap", e.target.value)
          }
        />

      </div>

      <div className="mt-8 rounded-2xl bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 p-5">

        <h3 className="font-semibold text-blue-700 dark:text-blue-400">
          💡 Tip
        </h3>

        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
          Adding your latest standardized test scores helps EduBridgeAI
          generate more accurate admission predictions and college
          recommendations.
        </p>

      </div>

    </SectionCard>
  );
}