import SectionCard from "./SectionCard";
import InputField from "./InputField";

export default function PersonalInformation({
  profile,
  handleChange,
}) {
  return (
    <SectionCard
      icon="👤"
      title="Personal Information"
      subtitle="Basic details used throughout your application."
    >

      <div className="grid md:grid-cols-2 gap-6">

        <InputField
          label="Full Name"
          value={profile.fullName || ""}
          placeholder="John Doe"
          onChange={(e) =>
            handleChange("fullName", e.target.value)
          }
        />

        <InputField
          label="Email"
          value={profile.email || ""}
          placeholder="example@email.com"
          onChange={(e) =>
            handleChange("email", e.target.value)
          }
        />

        <InputField
          label="Phone Number"
          value={profile.phone || ""}
          placeholder="+91 XXXXX XXXXX"
          onChange={(e) =>
            handleChange("phone", e.target.value)
          }
        />

        <InputField
          label="Country"
          value={profile.country || ""}
          placeholder="India"
          onChange={(e) =>
            handleChange("country", e.target.value)
          }
        />

      </div>

      <div className="mt-6">

        <label className="block mb-2 font-semibold text-slate-700 dark:text-slate-300">
          About Yourself
        </label>

        <textarea
          rows={5}
          value={profile.bio || ""}
          onChange={(e) =>
            handleChange("bio", e.target.value)
          }
          placeholder="Tell universities a little about yourself..."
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

    </SectionCard>
  );
}