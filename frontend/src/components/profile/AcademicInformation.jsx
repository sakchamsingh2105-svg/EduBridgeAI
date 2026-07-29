import SectionCard from "./SectionCard";
import InputField from "./InputField";

export default function AcademicInformation({
  profile,
  handleChange,
}) {
  return (
    <SectionCard
      icon="🎓"
      title="Academic Information"
      subtitle="Your school and academic background."
    >

      <div className="grid md:grid-cols-2 gap-6">

        <InputField
          label="School Name"
          value={profile.school || ""}
          placeholder="ABC Senior Secondary School"
          onChange={(e) =>
            handleChange("school", e.target.value)
          }
        />

        <InputField
          label="Current Grade"
          value={profile.grade || ""}
          placeholder="Class 11"
          onChange={(e) =>
            handleChange("grade", e.target.value)
          }
        />

        <InputField
          label="GPA / Percentage"
          value={profile.gpa || ""}
          placeholder="95% or 3.9 GPA"
          onChange={(e) =>
            handleChange("gpa", e.target.value)
          }
        />

        <InputField
          label="Graduation Year"
          value={profile.graduationYear || ""}
          placeholder="2028"
          onChange={(e) =>
            handleChange("graduationYear", e.target.value)
          }
        />

      </div>

      <div className="mt-6">

        <label className="block mb-2 font-semibold text-slate-700 dark:text-slate-300">
          Intended Major
        </label>

        <input
          type="text"
          value={profile.major || ""}
          placeholder="Computer Science"
          onChange={(e) =>
            handleChange("major", e.target.value)
          }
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
            outline-none
            focus:ring-2
            focus:ring-blue-500
          "
        />

      </div>

    </SectionCard>
  );
}