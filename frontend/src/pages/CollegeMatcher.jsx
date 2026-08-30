import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

import API_BASE_URL from "../config";
import { auth } from "../firebase";

import InputField from "../components/ui/InputField";
import Textarea from "../components/ui/Textarea";
import { Button } from "@/components/ui/Button";

import { saveUniversity } from "../services/universityService";

// ============================================================
// SIDEBAR
// ============================================================

import Sidebar from "../components/sidebar/Sidebar";

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function CollegeMatcher() {
  const [formData, setFormData] = useState({
    name: "",
    country: "",
    major: "",
    percentage: "",
    sat: "",
    budget: "",
    financialAid: "Yes",
    universitySize: "No Preference",
    researchInterest: "",
  });

  const [loading, setLoading] = useState(false);
  const [universities, setUniversities] = useState([]);

  // ==========================================================
  // HANDLE CHANGE
  // ==========================================================

  function handleChange(e) {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  }

  // ==========================================================
  // SUBMIT
  // ==========================================================

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      setLoading(true);
      setUniversities([]);

      // ======================================================
      // GET LOGGED-IN USER
      // ======================================================

      const user = auth.currentUser;

      if (!user) {
        toast.error(
          "Please log in before using College Matcher."
        );

        return;
      }

      console.log(
        "👤 College Matcher user:",
        user.uid
      );

      // ======================================================
      // SEND PROFILE + UID TO BACKEND
      // ======================================================

      const response = await axios.post(
        `${API_BASE_URL}/college-match`,
        {
          ...formData,
          uid: user.uid,
        }
      );

      // ======================================================
      // STORE RESULTS
      // ======================================================

      setUniversities(response.data);

      toast.success(
        "Recommendations generated successfully!"
      );

    } catch (error) {
      console.error(
        "College matcher error:",
        error
      );

      toast.error(
        error.response?.data?.error ||
          "Failed to generate recommendations."
      );

    } finally {
      setLoading(false);
    }
  }

  // ==========================================================
  // CREATE STABLE UNIVERSITY ID
  // ==========================================================
  //
  // The backend may return a university name without an ID.
  //
  // In that situation we generate a deterministic ID from the
  // university name so the same university receives the same ID
  // every time it is returned.
  // ==========================================================

  function createStableUniversityId(university) {
    if (!university) {
      return "";
    }

    // --------------------------------------------------------
    // USE EXISTING ID FIRST
    // --------------------------------------------------------

    const existingId =
      university.universityId ||
      university.id ||
      university.slug;

    if (
      existingId !== undefined &&
      existingId !== null &&
      String(existingId).trim()
    ) {
      return String(
        existingId
      ).trim();
    }

    // --------------------------------------------------------
    // GENERATE FROM UNIVERSITY NAME
    // --------------------------------------------------------

    const universityName =
      university.name ||
      university.universityName ||
      university.schoolName ||
      university.collegeName ||
      university.institutionName ||
      university.officialName ||
      university.title ||
      university.label ||
      "";

    const normalizedName =
      String(
        universityName
      )
        .trim()
        .toLowerCase()
        .replace(
          /&/g,
          "and"
        )
        .replace(
          /[^a-z0-9]+/g,
          "-"
        )
        .replace(
          /^-+|-+$/g,
          ""
        );

    if (
      !normalizedName
    ) {
      return "";
    }

    return normalizedName.slice(
      0,
      180
    );
  }

  // ==========================================================
  // SAVE UNIVERSITY
  // ==========================================================

  async function handleSaveUniversity(university) {
    try {
      // --------------------------------------------------------
      // CREATE A COPY
      // --------------------------------------------------------

      const universityToSave = {
        ...university,
      };

      // --------------------------------------------------------
      // ENSURE UNIVERSITY NAME
      // --------------------------------------------------------

      const universityName =
        universityToSave.name ||
        universityToSave.universityName ||
        universityToSave.schoolName ||
        universityToSave.collegeName ||
        universityToSave.institutionName ||
        universityToSave.officialName ||
        universityToSave.title ||
        universityToSave.label ||
        "";

      if (
        !String(
          universityName
        ).trim()
      ) {
        toast.error(
          "This university could not be identified because its name is missing."
        );

        return;
      }

      // --------------------------------------------------------
      // ENSURE STABLE UNIVERSITY ID
      // --------------------------------------------------------

      const stableId =
        createStableUniversityId(
          universityToSave
        );

      if (!stableId) {
        toast.error(
          "This university could not be identified."
        );

        console.error(
          "❌ University save failed: no stable ID could be created.",
          university
        );

        return;
      }

      // --------------------------------------------------------
      // NORMALIZE OBJECT BEFORE SAVING
      // --------------------------------------------------------

      universityToSave.universityId =
        stableId;

      universityToSave.name =
        String(
          universityName
        ).trim();

      // --------------------------------------------------------
      // DEBUG
      // --------------------------------------------------------

      console.log(
        "💾 Saving university:",
        {
          universityId:
            universityToSave.universityId,

          name:
            universityToSave.name,

          country:
            universityToSave.country,

          category:
            universityToSave.category,

          match:
            universityToSave.match,
        }
      );

      // --------------------------------------------------------
      // SAVE
      // --------------------------------------------------------

      const result =
        await saveUniversity(
          universityToSave
        );

      if (
        result?.success ===
        false
      ) {
        toast.error(
          result?.message ||
            "University could not be saved."
        );

        return;
      }

      toast.success(
        result?.message ||
          "University saved successfully!"
      );

    } catch (error) {
      console.error(
        "Save university error:",
        error
      );

      toast.error(
        error?.message ||
          "Failed to save university."
      );
    }
  }

  // ==========================================================
  // CATEGORY STYLES
  // ==========================================================

  function getCategoryStyles(category) {
    const normalized = String(
      category || ""
    ).toLowerCase();

    if (normalized.includes("reach")) {
      return {
        wrapper:
          "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900/50",

        badge:
          "bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300",

        icon: "🎯",
      };
    }

    if (normalized.includes("safety")) {
      return {
        wrapper:
          "bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-900/50",

        badge:
          "bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300",

        icon: "🛡️",
      };
    }

    return {
      wrapper:
        "bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900/50",

      badge:
        "bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300",

      icon: "✅",
    };
  }

  // ==========================================================
  // MATCH SCORE
  // ==========================================================

  function getMatchScore(uni) {
    const raw = uni?.match;

    if (typeof raw === "number") {
      return Math.max(
        0,
        Math.min(100, raw)
      );
    }

    const parsed = parseFloat(
      String(raw || "").replace(
        /[^\d.]/g,
        ""
      )
    );

    return Number.isFinite(parsed)
      ? Math.max(
          0,
          Math.min(100, parsed)
        )
      : 0;
  }

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">

      {/* ======================================================
          GLOBAL SIDEBAR
      ====================================================== */}

      <Sidebar />

      {/* ======================================================
          MAIN CONTENT
      ====================================================== */}

      <main className="ml-72 min-h-screen">

        <div className="mx-auto max-w-7xl px-6 py-10 lg:px-8">

          {/* =========================================================
              PAGE HEADER
          ========================================================= */}

          <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">

            <div>

              <div className="mb-4 flex items-center gap-3">

                <div
                  className="
                    flex
                    h-12
                    w-12
                    items-center
                    justify-center
                    rounded-2xl
                    bg-gradient-to-br
                    from-blue-500
                    to-purple-600
                    text-2xl
                    shadow-lg
                    shadow-blue-500/20
                  "
                >
                  🎓
                </div>

                <div>

                  <p
                    className="
                      text-xs
                      font-bold
                      uppercase
                      tracking-[0.25em]
                      text-blue-600
                      dark:text-blue-400
                    "
                  >
                    EduBridgeAI
                  </p>

                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    AI University Matching
                  </p>

                </div>

              </div>

              <h1
                className="
                  text-4xl
                  font-extrabold
                  tracking-tight
                  text-slate-900
                  dark:text-white
                  md:text-5xl
                "
              >
                AI College

                <span
                  className="
                    ml-2
                    bg-gradient-to-r
                    from-blue-500
                    via-indigo-500
                    to-purple-600
                    bg-clip-text
                    text-transparent
                  "
                >
                  Matcher
                </span>
              </h1>

              <p
                className="
                  mt-3
                  max-w-3xl
                  text-base
                  leading-8
                  text-slate-600
                  dark:text-slate-400
                  md:text-lg
                "
              >
                Discover universities that match
                your academic profile, intended
                major, financial situation,
                research interests, and admission
                goals.
              </p>

            </div>

            {/* STATUS */}

            <div
              className="
                flex
                items-center
                gap-4
                rounded-2xl
                border
                border-slate-200
                bg-white
                px-5
                py-4
                shadow-sm
                dark:border-slate-800
                dark:bg-slate-900
              "
            >

              <div
                className="
                  h-3
                  w-3
                  rounded-full
                  bg-emerald-500
                  shadow-[0_0_12px_rgba(16,185,129,0.7)]
                "
              />

              <div>

                <p
                  className="
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wider
                    text-slate-500
                    dark:text-slate-400
                  "
                >
                  AI Matcher
                </p>

                <p className="font-bold text-emerald-500">
                  Ready to analyze
                </p>

              </div>

            </div>

          </div>

          {/* =========================================================
              HERO
          ========================================================= */}

          <div
            className="
              relative
              mb-10
              overflow-hidden
              rounded-[2rem]
              bg-gradient-to-r
              from-blue-600
              via-indigo-600
              to-purple-700
              p-8
              shadow-2xl
              shadow-blue-900/20
              md:p-10
            "
          >

            <div
              className="
                absolute
                -right-24
                -top-28
                h-80
                w-80
                rounded-full
                bg-white/10
                blur-3xl
              "
            />

            <div
              className="
                absolute
                -bottom-32
                -left-24
                h-80
                w-80
                rounded-full
                bg-purple-400/20
                blur-3xl
              "
            />

            <div
              className="
                relative
                z-10
                flex
                flex-col
                gap-8
                lg:flex-row
                lg:items-center
                lg:justify-between
              "
            >

              <div className="max-w-3xl">

                <p
                  className="
                    text-sm
                    font-semibold
                    uppercase
                    tracking-[0.18em]
                    text-blue-100
                  "
                >
                  Personalized University Discovery
                </p>

                <h2 className="mt-3 text-3xl font-extrabold text-white md:text-4xl">
                  Find universities that fit YOU.
                </h2>

                <p
                  className="
                    mt-4
                    text-base
                    leading-8
                    text-blue-100
                    md:text-lg
                  "
                >
                  EduBridgeAI evaluates your
                  academics, SAT score, financial
                  requirements, preferred university
                  size, major, and research interests
                  to build a personalized college list.
                </p>

              </div>

              <div
                className="
                  flex
                  h-28
                  w-28
                  shrink-0
                  items-center
                  justify-center
                  rounded-3xl
                  border
                  border-white/20
                  bg-white/10
                  text-6xl
                  shadow-xl
                  backdrop-blur-sm
                  md:h-32
                  md:w-32
                "
              >
                🎯
              </div>

            </div>

          </div>

          {/* =========================================================
              FORM SECTION
          ========================================================= */}

          <div
            className="
              overflow-hidden
              rounded-3xl
              border
              border-slate-200
              bg-white
              shadow-xl
              dark:border-slate-800
              dark:bg-slate-900
            "
          >

            {/* FORM HEADER */}

            <div
              className="
                border-b
                border-slate-200
                px-8
                py-7
                dark:border-slate-800
                md:px-10
              "
            >

              <div className="flex items-center gap-4">

                <div
                  className="
                    flex
                    h-12
                    w-12
                    items-center
                    justify-center
                    rounded-2xl
                    bg-blue-100
                    text-2xl
                    dark:bg-blue-900/30
                  "
                >
                  🧑‍🎓
                </div>

                <div>

                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                    Tell us about yourself
                  </h2>

                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    The more information you provide,
                    the better your recommendations will
                    be.
                  </p>

                </div>

              </div>

            </div>

            <form
              onSubmit={handleSubmit}
              className="p-8 md:p-10"
            >

              {/* =====================================================
                  PERSONAL INFORMATION
              ===================================================== */}

              <div className="mb-10">

                <div className="mb-6 flex items-center gap-3">

                  <div
                    className="
                      h-9
                      w-1.5
                      rounded-full
                      bg-gradient-to-b
                      from-blue-500
                      to-indigo-600
                    "
                  />

                  <div>

                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                      Personal Information
                    </h3>

                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Basic information about you.
                    </p>

                  </div>

                </div>

                <div className="grid gap-6 md:grid-cols-2">

                  <InputField
                    label="Full Name"
                    name="name"
                    value={formData.name}
                    placeholder="Your Name"
                    onChange={handleChange}
                  />

                  <InputField
                    label="Country"
                    name="country"
                    value={formData.country}
                    placeholder="India"
                    onChange={handleChange}
                  />

                </div>

              </div>

              {/* =====================================================
                  ACADEMIC INFORMATION
              ===================================================== */}

              <div className="mb-10">

                <div className="mb-6 flex items-center gap-3">

                  <div
                    className="
                      h-9
                      w-1.5
                      rounded-full
                      bg-gradient-to-b
                      from-indigo-500
                      to-purple-600
                    "
                  />

                  <div>

                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                      Academic Profile
                    </h3>

                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Help us understand your
                      academic competitiveness.
                    </p>

                  </div>

                </div>

                <div className="grid gap-6 md:grid-cols-2">

                  <InputField
                    label="Intended Major"
                    name="major"
                    value={formData.major}
                    placeholder="Computer Science"
                    onChange={handleChange}
                  />

                  <InputField
                    label="Class 12 Percentage"
                    name="percentage"
                    type="number"
                    value={formData.percentage}
                    placeholder="95"
                    onChange={handleChange}
                  />

                  <InputField
                    label="SAT Score"
                    name="sat"
                    type="number"
                    value={formData.sat}
                    placeholder="1500"
                    onChange={handleChange}
                  />

                  <InputField
                    label="Annual Budget (USD)"
                    name="budget"
                    type="number"
                    value={formData.budget}
                    placeholder="10000"
                    onChange={handleChange}
                  />

                </div>

              </div>

              {/* =====================================================
                  PREFERENCES
              ===================================================== */}

              <div className="mb-10">

                <div className="mb-6 flex items-center gap-3">

                  <div
                    className="
                      h-9
                      w-1.5
                      rounded-full
                      bg-gradient-to-b
                      from-purple-500
                      to-pink-600
                    "
                  />

                  <div>

                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                      University Preferences
                    </h3>

                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Tell us what kind of university
                      environment you prefer.
                    </p>

                  </div>

                </div>

                <div className="grid gap-6 md:grid-cols-2">

                  <div>

                    <label
                      className="
                        mb-2
                        block
                        font-semibold
                        text-slate-700
                        dark:text-slate-300
                      "
                    >
                      Need Financial Aid?
                    </label>

                    <select
                      name="financialAid"
                      value={formData.financialAid}
                      onChange={handleChange}
                      className="
                        w-full
                        rounded-xl
                        border
                        border-slate-300
                        bg-white
                        px-4
                        py-3
                        text-slate-900
                        outline-none
                        transition
                        focus:ring-2
                        focus:ring-blue-500
                        dark:border-slate-700
                        dark:bg-slate-800
                        dark:text-white
                      "
                    >

                      <option value="Yes">
                        Yes
                      </option>

                      <option value="No">
                        No
                      </option>

                    </select>

                  </div>

                  <div>

                    <label
                      className="
                        mb-2
                        block
                        font-semibold
                        text-slate-700
                        dark:text-slate-300
                      "
                    >
                      Preferred University Size
                    </label>

                    <select
                      name="universitySize"
                      value={formData.universitySize}
                      onChange={handleChange}
                      className="
                        w-full
                        rounded-xl
                        border
                        border-slate-300
                        bg-white
                        px-4
                        py-3
                        text-slate-900
                        outline-none
                        transition
                        focus:ring-2
                        focus:ring-blue-500
                        dark:border-slate-700
                        dark:bg-slate-800
                        dark:text-white
                      "
                    >

                      <option value="No Preference">
                        No Preference
                      </option>

                      <option value="Small">
                        Small
                      </option>

                      <option value="Medium">
                        Medium
                      </option>

                      <option value="Large">
                        Large
                      </option>

                    </select>

                  </div>

                </div>

              </div>

              {/* =====================================================
                  RESEARCH INTERESTS
              ===================================================== */}

              <div className="mb-10">

                <Textarea
                  label="Research Interests"
                  name="researchInterest"
                  rows={5}
                  value={formData.researchInterest}
                  onChange={handleChange}
                  placeholder="Artificial Intelligence, Machine Learning, Robotics, Cybersecurity..."
                />

                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  Mention specific fields, technologies,
                  research areas, or career interests
                  that matter to you.
                </p>

              </div>

              {/* =====================================================
                  SUBMIT
              ===================================================== */}

              <div
                className="
                  border-t
                  border-slate-200
                  pt-7
                  dark:border-slate-800
                "
              >

                <Button
                  type="submit"
                  loading={loading}
                  className="
                    w-full
                    py-4
                    text-lg
                    font-bold
                  "
                >
                  🎯 Find My Best Universities
                </Button>

                <p className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
                  EduBridgeAI will analyze your profile
                  and generate personalized university
                  recommendations.
                </p>

              </div>

            </form>

          </div>

          {/* =========================================================
              RESULTS
          ========================================================= */}

          {universities.length > 0 && (

            <div className="mt-12">

              <div
                className="
                  mb-8
                  flex
                  flex-col
                  gap-5
                  lg:flex-row
                  lg:items-end
                  lg:justify-between
                "
              >

                <div>

                  <div className="flex items-center gap-3">

                    <div
                      className="
                        flex
                        h-10
                        w-10
                        items-center
                        justify-center
                        rounded-xl
                        bg-gradient-to-br
                        from-blue-500
                        to-purple-600
                        text-xl
                      "
                    >
                      🎓
                    </div>

                    <h2 className="text-3xl font-extrabold md:text-4xl">
                      Recommended Universities
                    </h2>

                  </div>

                  <p className="mt-3 text-slate-500 dark:text-slate-400">
                    Personalized recommendations generated
                    by EduBridgeAI.
                  </p>

                </div>

                <div
                  className="
                    inline-flex
                    items-center
                    gap-2
                    self-start
                    rounded-full
                    bg-blue-100
                    px-5
                    py-3
                    font-bold
                    text-blue-700
                    dark:bg-blue-900/30
                    dark:text-blue-300
                    lg:self-auto
                  "
                >
                  ✨ {universities.length} Universities Found
                </div>

              </div>

              <div className="grid gap-8">

                {universities.map(
                  (uni, index) => {

                    const score =
                      getMatchScore(uni);

                    const categoryStyles =
                      getCategoryStyles(
                        uni.category
                      );

                    return (

                      <div
                        key={index}
                        className="
                          overflow-hidden
                          rounded-3xl
                          border
                          border-slate-200
                          bg-white
                          shadow-xl
                          transition-all
                          duration-300
                          hover:shadow-2xl
                          dark:border-slate-800
                          dark:bg-slate-900
                        "
                      >

                        {/* RESULT HEADER */}

                        <div
                          className="
                            bg-gradient-to-r
                            from-blue-600
                            via-indigo-600
                            to-purple-700
                            p-8
                            text-white
                          "
                        >

                          <div
                            className="
                              flex
                              flex-col
                              gap-6
                              lg:flex-row
                              lg:items-center
                              lg:justify-between
                            "
                          >

                            <div>

                              <div className="flex items-center gap-3">

                                <div
                                  className="
                                    flex
                                    h-12
                                    w-12
                                    items-center
                                    justify-center
                                    rounded-2xl
                                    border
                                    border-white/20
                                    bg-white/10
                                    text-2xl
                                  "
                                >
                                  🏛️
                                </div>

                                <div>

                                  <h3 className="text-2xl font-extrabold md:text-3xl">
                                    {uni.name}
                                  </h3>

                                  <p className="mt-1 text-blue-100">
                                    🌍 {uni.country}
                                  </p>

                                </div>

                              </div>

                            </div>

                            <Button
                              onClick={() =>
                                handleSaveUniversity(
                                  uni
                                )
                              }
                              variant="secondary"
                              className="shrink-0"
                            >
                              ❤️ Save University
                            </Button>

                          </div>

                        </div>

                        {/* SCORE + CATEGORY */}

                        <div className="p-8">

                          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">

                            {/* MATCH SCORE */}

                            <div
                              className="
                                rounded-2xl
                                border
                                border-blue-100
                                bg-blue-50
                                p-5
                                dark:border-blue-900/40
                                dark:bg-blue-950/30
                              "
                            >

                              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                                Match Score
                              </p>

                              <div className="mt-2 flex items-end gap-2">

                                <h4 className="text-4xl font-extrabold text-blue-700 dark:text-blue-400">
                                  {uni.match ?? "--"}
                                </h4>

                              </div>

                              <div
                                className="
                                  mt-4
                                  h-2
                                  w-full
                                  overflow-hidden
                                  rounded-full
                                  bg-blue-100
                                  dark:bg-slate-700
                                "
                              >

                                <div
                                  className="
                                    h-full
                                    rounded-full
                                    bg-gradient-to-r
                                    from-blue-500
                                    to-purple-600
                                    transition-all
                                    duration-700
                                  "
                                  style={{
                                    width: `${score}%`,
                                  }}
                                />

                              </div>

                            </div>

                            {/* CATEGORY */}

                            <div
                              className={`
                                rounded-2xl
                                border
                                p-5
                                ${categoryStyles.wrapper}
                              `}
                            >

                              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                                Category
                              </p>

                              <h4
                                className="
                                  mt-2
                                  text-2xl
                                  font-extrabold
                                  text-slate-900
                                  dark:text-white
                                "
                              >
                                {categoryStyles.icon}{" "}
                                {uni.category ||
                                  "Target"}
                              </h4>

                              <span
                                className={`
                                  mt-3
                                  inline-block
                                  rounded-full
                                  px-3
                                  py-1
                                  text-xs
                                  font-bold
                                  ${categoryStyles.badge}
                                `}
                              >
                                Admission Strategy
                              </span>

                            </div>

                            {/* ACCEPTANCE RATE */}

                            <div
                              className="
                                rounded-2xl
                                border
                                border-orange-100
                                bg-orange-50
                                p-5
                                dark:border-orange-900/40
                                dark:bg-orange-950/20
                              "
                            >

                              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                                Acceptance Rate
                              </p>

                              <h4
                                className="
                                  mt-2
                                  text-2xl
                                  font-extrabold
                                  text-orange-600
                                  dark:text-orange-400
                                "
                              >
                                {uni.acceptanceRate ||
                                  "--"}
                              </h4>

                            </div>

                            {/* SCHOLARSHIP */}

                            <div
                              className="
                                rounded-2xl
                                border
                                border-purple-100
                                bg-purple-50
                                p-5
                                dark:border-purple-900/40
                                dark:bg-purple-950/20
                              "
                            >

                              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                                Scholarship
                              </p>

                              <h4
                                className="
                                  mt-2
                                  text-xl
                                  font-extrabold
                                  text-purple-700
                                  dark:text-purple-400
                                "
                              >
                                {uni.scholarship ||
                                  "--"}
                              </h4>

                            </div>

                          </div>

                          {/* AI EXPLANATION */}

                          <div
                            className="
                              mt-8
                              border-t
                              border-slate-200
                              pt-7
                              dark:border-slate-800
                            "
                          >

                            <div className="mb-4 flex items-center gap-3">

                              <div
                                className="
                                  flex
                                  h-10
                                  w-10
                                  items-center
                                  justify-center
                                  rounded-xl
                                  bg-gradient-to-br
                                  from-blue-500
                                  to-purple-600
                                  text-lg
                                "
                              >
                                🤖
                              </div>

                              <div>

                                <h4 className="text-xl font-bold text-slate-900 dark:text-white">
                                  Why EduBridgeAI Recommended This
                                </h4>

                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  Personalized AI analysis
                                </p>

                              </div>

                            </div>

                            <div
                              className="
                                rounded-2xl
                                border
                                border-slate-200
                                bg-slate-50
                                p-6
                                dark:border-slate-700
                                dark:bg-slate-800/70
                              "
                            >

                              <p
                                className="
                                  whitespace-pre-wrap
                                  leading-8
                                  text-slate-700
                                  dark:text-slate-300
                                "
                              >
                                {uni.reason ||
                                  "No explanation was provided."}
                              </p>

                            </div>

                          </div>

                        </div>

                      </div>

                    );
                  }
                )}

              </div>

            </div>

          )}

          {/* =========================================================
              EMPTY STATE
          ========================================================= */}

          {!loading &&
            universities.length === 0 && (

              <div
                className="
                  mt-12
                  rounded-3xl
                  border
                  border-slate-200
                  bg-white
                  p-10
                  text-center
                  shadow-xl
                  dark:border-slate-800
                  dark:bg-slate-900
                  md:p-14
                "
              >

                <div
                  className="
                    mx-auto
                    flex
                    h-24
                    w-24
                    items-center
                    justify-center
                    rounded-3xl
                    bg-gradient-to-br
                    from-blue-500
                    to-purple-600
                    text-5xl
                    shadow-xl
                    shadow-blue-500/20
                  "
                >
                  🎓
                </div>

                <h2
                  className="
                    mt-7
                    text-3xl
                    font-extrabold
                    text-slate-900
                    dark:text-white
                    md:text-4xl
                  "
                >
                  Ready to Find Your Dream
                  Universities?
                </h2>

                <p
                  className="
                    mx-auto
                    mt-4
                    max-w-3xl
                    leading-8
                    text-slate-500
                    dark:text-slate-400
                  "
                >
                  Fill in your academic profile above
                  and let EduBridgeAI analyze your grades,
                  SAT score, budget, financial aid
                  requirements, intended major, university
                  preferences, and research interests.
                </p>

                {/* STRATEGY CARDS */}

                <div className="mt-10 grid gap-6 text-left md:grid-cols-3">

                  {/* REACH */}

                  <div
                    className="
                      rounded-2xl
                      border
                      border-red-200
                      bg-red-50
                      p-6
                      dark:border-red-900/40
                      dark:bg-red-950/20
                    "
                  >

                    <div className="mb-4 text-4xl">
                      🎯
                    </div>

                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                      Reach
                    </h3>

                    <p className="mt-2 leading-7 text-slate-500 dark:text-slate-400">
                      Highly competitive universities
                      where admission is difficult but
                      potentially achievable.
                    </p>

                  </div>

                  {/* TARGET */}

                  <div
                    className="
                      rounded-2xl
                      border
                      border-blue-200
                      bg-blue-50
                      p-6
                      dark:border-blue-900/40
                      dark:bg-blue-950/20
                    "
                  >

                    <div className="mb-4 text-4xl">
                      ✅
                    </div>

                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                      Target
                    </h3>

                    <p className="mt-2 leading-7 text-slate-500 dark:text-slate-400">
                      Universities that closely align
                      with your academic profile and
                      goals.
                    </p>

                  </div>

                  {/* SAFETY */}

                  <div
                    className="
                      rounded-2xl
                      border
                      border-green-200
                      bg-green-50
                      p-6
                      dark:border-green-900/40
                      dark:bg-green-950/20
                    "
                  >

                    <div className="mb-4 text-4xl">
                      🛡️
                    </div>

                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                      Safety
                    </h3>

                    <p className="mt-2 leading-7 text-slate-500 dark:text-slate-400">
                      Universities where your profile
                      is comparatively stronger than the
                      typical admitted student.
                    </p>

                  </div>

                </div>

              </div>
            )}

          {/* =========================================================
              FOOTER
          ========================================================= */}

          <div
            className="
              mt-12
              rounded-3xl
              border
              border-slate-800
              bg-slate-900
              p-8
              text-center
              text-white
              dark:bg-slate-950
              md:p-10
            "
          >

            <div
              className="
                mx-auto
                flex
                h-12
                w-12
                items-center
                justify-center
                rounded-2xl
                bg-gradient-to-br
                from-blue-500
                to-purple-600
                text-xl
              "
            >
              🤖
            </div>

            <h2 className="mt-5 text-2xl font-bold">
              EduBridgeAI College Matcher
            </h2>

            <p className="mx-auto mt-3 max-w-2xl leading-7 text-slate-400">
              Build a smarter university list by
              combining your academic profile,
              financial needs, interests, and
              admission strategy.
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-6 text-sm text-slate-400">

              <span>
                🎯 Personalized Matching
              </span>

              <span>
                🎓 University Research
              </span>

              <span>
                💰 Financial Fit
              </span>

              <span>
                🤖 AI Guidance
              </span>

            </div>

          </div>

        </div>

      </main>

      {/* ===========================================================
          LOADING OVERLAY
      =========================================================== */}

      {loading && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/70 backdrop-blur-sm">
          <div className="mx-6 w-full max-w-md rounded-3xl border border-white/10 bg-slate-900 p-8 text-center shadow-2xl">
            <div className="relative mx-auto h-24 w-24">
              <div className="absolute inset-0 rounded-full border-4 border-blue-500/20" />
              <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-blue-500 border-r-indigo-500" />
              <div className="absolute inset-3 flex items-center justify-center rounded-full bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 text-3xl shadow-lg shadow-blue-500/30">
                🎓
              </div>
            </div>

            <h2 className="mt-7 text-2xl font-black text-white">
              Finding Your Best Universities
            </h2>

            <p className="mt-3 leading-7 text-slate-300">
              EduBridgeAI is analyzing your academics, SAT score, budget, financial aid needs, major, university preferences, and research interests.
            </p>

            <div className="mt-6 flex items-center justify-center gap-2 text-sm font-semibold text-blue-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-blue-400" />
              <span>Building your personalized university list...</span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}