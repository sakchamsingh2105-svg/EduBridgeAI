import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import Sidebar from "../components/sidebar/Sidebar";
import { auth } from "../firebase";
import { getProfile, saveProfile } from "../services/profileService";

// =========================================================
// PROFILE PAGE
// =========================================================

export default function Profile() {
  const [loading, setLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);

  const [profile, setProfile] = useState({});

  // =========================================================
  // SIDEBAR TOGGLE
  // =========================================================

  const [showSidebar, setShowSidebar] = useState(true);

  // =========================================================
  // LOAD PROFILE
  // =========================================================

  useEffect(() => {
    loadProfile();
  }, []);

  // =========================================================
  // LOAD PROFILE
  // =========================================================

  async function loadProfile() {
    if (!auth.currentUser) {
      setProfileLoading(false);
      return;
    }

    try {
      const data = await getProfile(auth.currentUser.uid);

      if (data) {
        setProfile(data);
      }
    } catch (err) {
      console.error("Profile loading error:", err);
      toast.error("Unable to load profile.");
    } finally {
      setProfileLoading(false);
    }
  }

  // =========================================================
  // CHANGE PROFILE FIELD
  // =========================================================

  function handleChange(field, value) {
    setProfile((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  // =========================================================
  // SAVE PROFILE
  // =========================================================

  async function handleSave() {
    if (!auth.currentUser) {
      toast.error("Please login first.");
      return;
    }

    setLoading(true);

    try {
      await saveProfile(auth.currentUser.uid, profile);

      toast.success("Profile saved successfully!");
    } catch (err) {
      console.error("Profile save error:", err);
      toast.error("Failed to save profile.");
    } finally {
      setLoading(false);
    }
  }

  // =========================================================
  // PROFILE COMPLETION
  // =========================================================

  const completion = useMemo(() => {
    const fields = [
      profile.fullName,
      profile.email,
      profile.phone,
      profile.school,
      profile.currentClass,
      profile.graduationYear,
      profile.percentage,
      profile.gpa,
      profile.sat,
      profile.major,
      profile.dreamUniversity,
      profile.dreamUniversity2,
      profile.dreamUniversity3,
      profile.country,
      profile.studyCountry,
      profile.bio,
      profile.extracurriculars,
    ];

    const completed = fields.filter(
      (field) =>
        field !== undefined &&
        field !== null &&
        String(field).trim() !== ""
    ).length;

    return Math.round((completed / fields.length) * 100);
  }, [profile]);

  // =========================================================
  // PROFILE LOADING
  // =========================================================

  if (profileLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white flex transition-colors duration-300">

        {showSidebar && <Sidebar />}

        <main
          className={`flex-1 min-h-screen flex items-center justify-center p-8 transition-all duration-300 ${
            showSidebar ? "lg:ml-72" : "ml-0"
          }`}
        >

          <div className="text-center">

            <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-xl">
              <span className="text-2xl animate-pulse">
                ✨
              </span>
            </div>

            <h2 className="mt-6 text-2xl font-bold text-slate-900 dark:text-white">
              Loading your profile...
            </h2>

            <p className="mt-2 text-slate-500 dark:text-slate-400">
              Preparing your personalized admission profile.
            </p>

          </div>

        </main>

      </div>
    );
  }

  // =========================================================
  // MAIN PAGE
  // =========================================================

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white transition-colors duration-300">

      {/* =====================================================
          DASHBOARD-STYLE SIDEBAR
      ===================================================== */}

      {showSidebar && <Sidebar />}

      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <main
        className={`ml-0 min-h-screen px-5 sm:px-8 lg:px-10 xl:px-12 pt-8 pb-16 transition-all duration-300 ${
          showSidebar ? "lg:ml-72" : "ml-0"
        }`}
      >

        <div className="max-w-7xl mx-auto">

          {/* =================================================
              PAGE HEADER
          ================================================= */}

          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">

            <div>

              <div className="flex items-center gap-3 mb-4">

                <div className="
                  w-12
                  h-12
                  rounded-2xl
                  bg-gradient-to-br
                  from-cyan-400
                  to-blue-600
                  flex
                  items-center
                  justify-center
                  text-2xl
                  shadow-lg
                ">
                  👤
                </div>

                <div>

                  <p className="
                    text-sm
                    font-bold
                    tracking-[0.25em]
                    text-cyan-500
                    dark:text-cyan-400
                  ">
                    EDUBRIDGEAI
                  </p>

                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Student Profile
                  </p>

                </div>

              </div>

              <h1 className="
                text-5xl
                md:text-6xl
                font-extrabold
                tracking-tight
                text-slate-900
                dark:text-white
              ">

                Your{" "}

                <span className="
                  bg-gradient-to-r
                  from-cyan-400
                  via-blue-500
                  to-purple-500
                  bg-clip-text
                  text-transparent
                ">
                  Profile
                </span>

              </h1>

              <p className="
                mt-5
                max-w-3xl
                text-lg
                leading-8
                text-slate-600
                dark:text-slate-400
              ">
                Build your complete student profile so EduBridgeAI can
                provide more personalized admission guidance, university
                recommendations, scholarship opportunities and AI insights.
              </p>

            </div>

            {/* PROFILE STATUS */}

            <div className="flex items-center gap-3">

              {/* SIDEBAR TOGGLE */}

              <button
                type="button"
                onClick={() =>
                  setShowSidebar((previous) => !previous)
                }
                className="
                  rounded-2xl
                  border
                  border-slate-200
                  dark:border-slate-800
                  bg-white
                  dark:bg-slate-900
                  px-5
                  py-4
                  text-sm
                  font-semibold
                  text-slate-700
                  dark:text-slate-200
                  shadow-lg
                  transition
                  hover:bg-slate-50
                  dark:hover:bg-slate-800
                "
              >
                {showSidebar
                  ? "← Hide Sidebar"
                  : "☰ Show Sidebar"}
              </button>

              <div className="
                shrink-0
                rounded-2xl
                border
                border-slate-200
                dark:border-slate-800
                bg-white
                dark:bg-slate-900
                px-6
                py-5
                shadow-lg
                shadow-slate-200/50
                dark:shadow-black/20
                transition-colors
              ">

                <div className="flex items-center gap-3">

                  <span className="
                    w-3
                    h-3
                    rounded-full
                    bg-emerald-500
                    shadow-[0_0_12px_rgba(16,185,129,0.7)]
                  " />

                  <div>

                    <p className="
                      text-xs
                      uppercase
                      tracking-wider
                      text-slate-500
                      dark:text-slate-500
                    ">
                      Profile Status
                    </p>

                    <p className="font-bold text-emerald-500 dark:text-emerald-400">
                      Active
                    </p>

                  </div>

                </div>

              </div>

            </div>

          </div>

          {/* =================================================
              PROFILE HERO
          ================================================= */}

          <section className="
            relative
            overflow-hidden
            rounded-[2rem]
            bg-gradient-to-r
            from-blue-600
            via-indigo-600
            to-purple-700
            p-8
            md:p-10
            text-white
            shadow-2xl
            mb-8
          ">

            <div className="
              absolute
              -right-20
              -top-20
              w-64
              h-64
              bg-white/10
              rounded-full
              blur-2xl
            " />

            <div className="
              absolute
              -left-20
              -bottom-24
              w-72
              h-72
              bg-cyan-400/10
              rounded-full
              blur-3xl
            " />

            <div className="
              relative
              flex
              flex-col
              xl:flex-row
              xl:items-center
              xl:justify-between
              gap-8
            ">

              <div className="flex items-center gap-6">

                <div className="
                  w-24
                  h-24
                  rounded-3xl
                  bg-white/15
                  border
                  border-white/25
                  backdrop-blur-md
                  flex
                  items-center
                  justify-center
                  text-5xl
                  font-bold
                  shadow-xl
                ">
                  {(profile.fullName || "S")
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div>

                  <p className="
                    text-sm
                    font-bold
                    tracking-widest
                    text-blue-100
                    uppercase
                  ">
                    Student Account
                  </p>

                  <h2 className="
                    text-3xl
                    md:text-4xl
                    font-extrabold
                    mt-2
                  ">
                    {profile.fullName || "Student"}
                  </h2>

                  <p className="
                    mt-2
                    text-blue-100
                    text-lg
                  ">
                    {profile.major || "Computer Science"}
                  </p>

                </div>

              </div>

              <div className="
                min-w-[250px]
                rounded-2xl
                border
                border-white/20
                bg-white/10
                backdrop-blur-md
                p-5
              ">

                <p className="text-sm text-blue-100">
                  Dream University
                </p>

                <p className="text-xl font-bold mt-2">
                  {profile.dreamUniversity || "Not set"}
                </p>

              </div>

            </div>

          </section>

          {/* =================================================
              PROFILE STATS
          ================================================= */}

          <div className="
            grid
            sm:grid-cols-2
            xl:grid-cols-4
            gap-6
            mb-8
          ">

            <ProfileStat
              icon="🎓"
              label="Academic"
              value={
                profile.percentage
                  ? `${profile.percentage}%`
                  : "Not set"
              }
              description="Academic performance"
            />

            <ProfileStat
              icon="📊"
              label="SAT Score"
              value={profile.sat || "Not set"}
              description="Standardized testing"
            />

            <ProfileStat
              icon="💻"
              label="Major"
              value={profile.major || "Not set"}
              description="Intended field of study"
            />

            <ProfileStat
              icon="🏛️"
              label="Target"
              value={
                profile.dreamUniversity || "Not set"
              }
              description="Dream university"
            />

          </div>

          {/* =================================================
              PROFILE COMPLETION
          ================================================= */}

          <section className="
            bg-white
            dark:bg-slate-900
            rounded-3xl
            border
            border-slate-200
            dark:border-slate-800
            shadow-xl
            shadow-slate-200/40
            dark:shadow-black/20
            p-7
            mb-8
            transition-colors
          ">

            <div className="
              flex
              flex-col
              md:flex-row
              md:items-center
              md:justify-between
              gap-5
            ">

              <div>

                <p className="
                  text-sm
                  font-bold
                  uppercase
                  tracking-wider
                  text-blue-500
                  dark:text-blue-400
                ">
                  Profile Completion
                </p>

                <h2 className="
                  text-2xl
                  font-bold
                  text-slate-900
                  dark:text-white
                  mt-1
                ">
                  {completion}% complete
                </h2>

                <p className="
                  text-slate-500
                  dark:text-slate-400
                  mt-2
                ">
                  Complete your profile to receive better AI
                  recommendations.
                </p>

              </div>

              <div className="w-full md:w-80">

                <div className="
                  flex
                  justify-between
                  text-sm
                  mb-2
                ">

                  <span className="text-slate-500 dark:text-slate-400">
                    Progress
                  </span>

                  <span className="font-bold text-blue-500 dark:text-blue-400">
                    {completion}%
                  </span>

                </div>

                <div className="
                  h-3
                  rounded-full
                  bg-slate-200
                  dark:bg-slate-800
                  overflow-hidden
                ">

                  <div
                    className="
                      h-full
                      rounded-full
                      bg-gradient-to-r
                      from-cyan-500
                      via-blue-600
                      to-purple-600
                      transition-all
                      duration-500
                    "
                    style={{
                      width: `${completion}%`,
                    }}
                  />

                </div>

              </div>

            </div>

          </section>

          {/* =================================================
              PERSONAL + ACADEMIC
          ================================================= */}

          <div className="
            grid
            xl:grid-cols-2
            gap-8
          ">

            <ProfileCard
              icon="👤"
              title="Personal Information"
              description="Your basic personal and contact details."
            >

              <InputField
                label="Full Name"
                value={profile.fullName}
                onChange={(value) =>
                  handleChange("fullName", value)
                }
                placeholder="Sakcham Kumar"
              />

              <InputField
                label="Email"
                type="email"
                value={profile.email}
                onChange={(value) =>
                  handleChange("email", value)
                }
                placeholder="you@example.com"
              />

              <InputField
                label="Phone"
                value={profile.phone}
                onChange={(value) =>
                  handleChange("phone", value)
                }
                placeholder="+91 XXXXX XXXXX"
              />

              <InputField
                label="Country"
                value={profile.country}
                onChange={(value) =>
                  handleChange("country", value)
                }
                placeholder="India"
              />

            </ProfileCard>

            <ProfileCard
              icon="🎓"
              title="Academic Information"
              description="Your current education and academic performance."
            >

              <InputField
                label="School"
                value={profile.school}
                onChange={(value) =>
                  handleChange("school", value)
                }
                placeholder="Your school"
              />

              <InputField
                label="Current Class"
                value={profile.currentClass}
                onChange={(value) =>
                  handleChange("currentClass", value)
                }
                placeholder="Class 11"
              />

              <div className="grid sm:grid-cols-2 gap-5">

                <InputField
                  label="Graduation Year"
                  value={profile.graduationYear}
                  onChange={(value) =>
                    handleChange("graduationYear", value)
                  }
                  placeholder="2028"
                />

                <InputField
                  label="Percentage"
                  value={profile.percentage}
                  onChange={(value) =>
                    handleChange("percentage", value)
                  }
                  placeholder="86"
                />

              </div>

              <InputField
                label="GPA"
                value={profile.gpa}
                onChange={(value) =>
                  handleChange("gpa", value)
                }
                placeholder="95"
              />

            </ProfileCard>

          </div>

          {/* =================================================
              TEST SCORES + DREAM UNIVERSITIES
          ================================================= */}

          <div className="
            grid
            xl:grid-cols-2
            gap-8
            mt-8
          ">

            <ProfileCard
              icon="📊"
              title="Test Scores"
              description="Add your standardized test scores."
            >

              <InputField
                label="SAT Score"
                value={profile.sat}
                onChange={(value) =>
                  handleChange("sat", value)
                }
                placeholder="1560"
              />

              <InputField
                label="Study Country"
                value={profile.studyCountry}
                onChange={(value) =>
                  handleChange("studyCountry", value)
                }
                placeholder="USA"
              />

            </ProfileCard>

            <ProfileCard
              icon="🏛️"
              title="Dream Universities"
              description="Tell EduBridgeAI where you want to study."
            >

              <InputField
                label="Dream University"
                value={profile.dreamUniversity}
                onChange={(value) =>
                  handleChange("dreamUniversity", value)
                }
                placeholder="Harvard University"
              />

              <InputField
                label="Second Choice"
                value={profile.dreamUniversity2}
                onChange={(value) =>
                  handleChange("dreamUniversity2", value)
                }
                placeholder="Princeton University"
              />

              <InputField
                label="Third Choice"
                value={profile.dreamUniversity3}
                onChange={(value) =>
                  handleChange("dreamUniversity3", value)
                }
                placeholder="MIT"
              />

            </ProfileCard>

          </div>

          {/* =================================================
              MAJOR + ACTIVITIES
          ================================================= */}

          <div className="
            grid
            xl:grid-cols-2
            gap-8
            mt-8
          ">

            <ProfileCard
              icon="💻"
              title="Intended Major"
              description="Your intended area of study."
            >

              <InputField
                label="Major"
                value={profile.major}
                onChange={(value) =>
                  handleChange("major", value)
                }
                placeholder="Computer Science"
              />

              <TextAreaField
                label="About You"
                value={profile.bio}
                onChange={(value) =>
                  handleChange("bio", value)
                }
                placeholder="Tell us about yourself, your interests and your goals..."
              />

            </ProfileCard>

            <ProfileCard
              icon="🚀"
              title="Activities & Extracurriculars"
              description="Highlight your experiences, leadership and projects."
            >

              <TextAreaField
                label="Extracurricular Activities"
                value={profile.extracurriculars}
                onChange={(value) =>
                  handleChange("extracurriculars", value)
                }
                placeholder="Debate, AI projects, teaching, sports, clubs..."
                rows={7}
              />

            </ProfileCard>

          </div>

          {/* =================================================
              AI PERSONALIZATION
          ================================================= */}

          <section className="
            mt-8
            rounded-3xl
            bg-gradient-to-r
            from-slate-900
            to-slate-950
            dark:from-slate-900
            dark:to-slate-950
            border
            border-slate-800
            text-white
            p-8
            shadow-xl
          ">

            <div className="
              flex
              flex-col
              md:flex-row
              md:items-center
              md:justify-between
              gap-6
            ">

              <div>

                <div className="flex items-center gap-3">

                  <span className="text-3xl">
                    🤖
                  </span>

                  <h2 className="text-2xl font-bold">
                    AI Personalization
                  </h2>

                </div>

                <p className="
                  mt-3
                  max-w-2xl
                  text-slate-300
                  leading-7
                ">
                  EduBridgeAI uses your profile to personalize
                  university recommendations, scholarship matches,
                  admission insights, essay feedback and your overall
                  admission strategy.
                </p>

              </div>

              <div className="
                shrink-0
                rounded-2xl
                bg-white/10
                border
                border-white/10
                px-6
                py-5
              ">

                <p className="text-sm text-slate-400">
                  Profile strength
                </p>

                <p className="text-3xl font-bold mt-1">
                  {completion}%
                </p>

              </div>

            </div>

          </section>

          {/* =================================================
              SAVE BUTTON
          ================================================= */}

          <div className="flex justify-end mt-8">

            <button
              onClick={handleSave}
              disabled={loading}
              className="
                inline-flex
                items-center
                justify-center
                gap-3
                px-10
                py-4
                rounded-2xl
                font-bold
                text-white
                bg-gradient-to-r
                from-blue-600
                to-purple-600
                hover:from-blue-700
                hover:to-purple-700
                shadow-xl
                hover:shadow-2xl
                transition-all
                duration-200
                disabled:opacity-60
                disabled:cursor-not-allowed
              "
            >

              {loading ? (
                <>
                  <span className="
                    w-5
                    h-5
                    border-2
                    border-white/40
                    border-t-white
                    rounded-full
                    animate-spin
                  " />

                  Saving Profile...
                </>
              ) : (
                <>
                  💾 Save Profile
                </>
              )}

            </button>

          </div>

        </div>

      </main>

      {/* =====================================================
          FLOATING EDUBRIDGEAI LOGO
          Matches the dashboard-style branding and stays visible
          while editing the profile.
      ====================================================== */}
      <a
        href="/chat"
        aria-label="Open EduBridgeAI AI Assistant"
        title="EduBridgeAI AI Assistant"
        className="
          fixed
          bottom-6
          right-6
          z-[60]
          flex
          h-14
          w-14
          items-center
          justify-center
          rounded-full
          bg-gradient-to-br
          from-cyan-400
          via-blue-500
          to-purple-600
          text-2xl
          text-white
          shadow-2xl
          shadow-blue-600/30
          ring-4
          ring-white/70
          transition-all
          duration-300
          hover:-translate-y-1
          hover:scale-105
          hover:shadow-blue-600/50
          dark:ring-slate-950/80
        "
      >
        ✨
      </a>

    </div>
  );
}


// =========================================================
// PROFILE STAT
// =========================================================

function ProfileStat({
  icon,
  label,
  value,
  description,
}) {
  return (
    <div className="
      rounded-3xl
      bg-white
      dark:bg-slate-900
      border
      border-slate-200
      dark:border-slate-800
      p-6
      shadow-xl
      shadow-slate-200/40
      dark:shadow-black/20
      hover:border-slate-300
      dark:hover:border-slate-700
      transition
    ">

      <div className="
        flex
        items-start
        justify-between
      ">

        <div className="
          w-12
          h-12
          rounded-2xl
          bg-blue-100
          dark:bg-blue-900/30
          flex
          items-center
          justify-center
          text-2xl
        ">
          {icon}
        </div>

        <span className="
          text-xs
          font-bold
          uppercase
          tracking-wider
          text-slate-400
          dark:text-slate-500
        ">
          {label}
        </span>

      </div>

      <h3 className="
        mt-6
        text-2xl
        font-extrabold
        text-slate-900
        dark:text-white
        break-words
      ">
        {value}
      </h3>

      <p className="
        mt-2
        text-sm
        text-slate-500
        dark:text-slate-400
      ">
        {description}
      </p>

    </div>
  );
}


// =========================================================
// PROFILE CARD
// =========================================================

function ProfileCard({
  icon,
  title,
  description,
  children,
}) {
  return (
    <section className="
      bg-white
      dark:bg-slate-900
      rounded-3xl
      border
      border-slate-200
      dark:border-slate-800
      shadow-xl
      shadow-slate-200/40
      dark:shadow-black/20
      p-7
      transition-colors
    ">

      <div className="
        flex
        items-start
        gap-4
        mb-7
      ">

        <div className="
          w-12
          h-12
          shrink-0
          rounded-2xl
          bg-gradient-to-br
          from-blue-500
          to-purple-600
          flex
          items-center
          justify-center
          text-2xl
          shadow-lg
        ">
          {icon}
        </div>

        <div>

          <h2 className="
            text-2xl
            font-bold
            text-slate-900
            dark:text-white
          ">
            {title}
          </h2>

          <p className="
            mt-1
            text-sm
            text-slate-500
            dark:text-slate-400
          ">
            {description}
          </p>

        </div>

      </div>

      <div className="space-y-5">
        {children}
      </div>

    </section>
  );
}


// =========================================================
// INPUT FIELD
// =========================================================

function InputField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}) {
  return (
    <div>

      <label className="
        block
        text-sm
        font-semibold
        text-slate-700
        dark:text-slate-300
        mb-2
      ">
        {label}
      </label>

      <input
        type={type}
        value={value || ""}
        onChange={(e) =>
          onChange(e.target.value)
        }
        placeholder={placeholder}
        className="
          w-full
          rounded-xl
          border
          border-slate-300
          dark:border-slate-700
          bg-white
          dark:bg-slate-800
          text-slate-900
          dark:text-white
          placeholder-slate-400
          dark:placeholder-slate-500
          px-4
          py-3.5
          outline-none
          transition
          focus:border-blue-500
          focus:ring-4
          focus:ring-blue-500/10
        "
      />

    </div>
  );
}


// =========================================================
// TEXTAREA
// =========================================================

function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
  rows = 5,
}) {
  return (
    <div>

      <label className="
        block
        text-sm
        font-semibold
        text-slate-700
        dark:text-slate-300
        mb-2
      ">
        {label}
      </label>

      <textarea
        rows={rows}
        value={value || ""}
        onChange={(e) =>
          onChange(e.target.value)
        }
        placeholder={placeholder}
        className="
          w-full
          rounded-xl
          border
          border-slate-300
          dark:border-slate-700
          bg-white
          dark:bg-slate-800
          text-slate-900
          dark:text-white
          placeholder-slate-400
          dark:placeholder-slate-500
          px-4
          py-3.5
          outline-none
          transition
          resize-none
          focus:border-blue-500
          focus:ring-4
          focus:ring-blue-500/10
        "
      />

    </div>
  );
}