import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { auth } from "../firebase";

import {
  getUniversityComparisons,
  deleteUniversityComparison,
} from "../services/universityComparisonService";

import Sidebar from "../components/sidebar/Sidebar";

/* ============================================================
   HELPERS
============================================================ */

function getUniversityName(university) {
  if (!university) {
    return "Unknown University";
  }

  if (typeof university === "string") {
    return university;
  }

  if (typeof university === "object") {
    return (
      university.name ||
      university.universityName ||
      university.title ||
      "Unknown University"
    );
  }

  return "Unknown University";
}

function getWinnerName(winner) {
  if (!winner) {
    return "";
  }

  if (typeof winner === "string") {
    return winner;
  }

  if (typeof winner === "object") {
    return (
      winner.name ||
      winner.universityName ||
      winner.title ||
      ""
    );
  }

  return "";
}

function getTimestampValue(timestamp) {
  if (!timestamp) return 0;

  try {
    if (timestamp?.toDate) {
      return timestamp.toDate().getTime();
    }

    const date = new Date(timestamp);

    if (Number.isNaN(date.getTime())) {
      return 0;
    }

    return date.getTime();
  } catch {
    return 0;
  }
}

/* ============================================================
   MAIN COMPONENT
============================================================ */

export default function UniversityComparisonHistory() {
  const [comparisons, setComparisons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("latest");
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    loadComparisons();
  }, []);

  async function loadComparisons() {
    try {
      setLoading(true);

      if (!auth.currentUser) {
        setComparisons([]);
        return;
      }

      const data = await getUniversityComparisons(
        auth.currentUser.uid
      );

      console.log("University comparison history:", data);

      setComparisons(
        Array.isArray(data) ? data : []
      );
    } catch (error) {
      console.error("Failed to load comparisons:", error);
      setComparisons([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this university comparison?"
    );

    if (!confirmed) return;

    try {
      if (!auth.currentUser) {
        alert("Please login first.");
        return;
      }

      setDeletingId(id);

      await deleteUniversityComparison(
        auth.currentUser.uid,
        id
      );

      setComparisons((prev) =>
        prev.filter(
          (comparison) => comparison.id !== id
        )
      );
    } catch (error) {
      console.error("Delete comparison error:", error);
      alert("Unable to delete comparison.");
    } finally {
      setDeletingId(null);
    }
  }

  function formatDate(timestamp) {
    if (!timestamp) {
      return "Unknown date";
    }

    try {
      let date;

      if (timestamp?.toDate) {
        date = timestamp.toDate();
      } else {
        date = new Date(timestamp);
      }

      if (Number.isNaN(date.getTime())) {
        return "Unknown date";
      }

      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return "Unknown date";
    }
  }

  const filteredComparisons = useMemo(() => {
    let list = [...comparisons];

    const query = search.trim().toLowerCase();

    if (query) {
      list = list.filter((comparison) => {
        const university1 =
          getUniversityName(
            comparison.university1
          ).toLowerCase();

        const university2 =
          getUniversityName(
            comparison.university2
          ).toLowerCase();

        const winner =
          getWinnerName(
            comparison.winner
          ).toLowerCase();

        return (
          university1.includes(query) ||
          university2.includes(query) ||
          winner.includes(query)
        );
      });
    }

    if (sortBy === "winner") {
      list.sort((a, b) =>
        getWinnerName(a.winner).localeCompare(
          getWinnerName(b.winner)
        )
      );
    }

    if (sortBy === "university") {
      list.sort((a, b) =>
        getUniversityName(
          a.university1
        ).localeCompare(
          getUniversityName(
            b.university1
          )
        )
      );
    }

    if (sortBy === "latest") {
      list.sort((a, b) => {
        const dateA =
          getTimestampValue(a.createdAt);

        const dateB =
          getTimestampValue(b.createdAt);

        return dateB - dateA;
      });
    }

    return list;
  }, [comparisons, search, sortBy]);

  /* ==========================================================
     LOADING
  ========================================================== */

  if (loading) {
    return (
      <div className="
        min-h-screen
        bg-slate-50
        text-slate-900
        dark:bg-[#020617]
        dark:text-white
        transition-colors
        duration-300
      ">
        <Sidebar />

        <main className="ml-72 min-h-screen">
          <div className="min-h-screen flex items-center justify-center px-6">
            <div className="text-center">
              <div className="
                mx-auto
                w-20
                h-20
                rounded-3xl
                bg-gradient-to-br
                from-blue-500
                to-purple-600
                shadow-2xl
                shadow-blue-500/30
                flex
                items-center
                justify-center
              ">
                <span className="text-4xl animate-pulse">
                  🏛️
                </span>
              </div>

              <h1 className="
                mt-8
                text-3xl
                font-black
                text-slate-900
                dark:text-white
              ">
                Loading your comparisons
              </h1>

              <p className="
                mt-3
                text-slate-600
                dark:text-slate-400
              ">
                Preparing your university research workspace...
              </p>

              <div className="
                mt-8
                mx-auto
                w-72
                h-1.5
                rounded-full
                bg-slate-200
                dark:bg-slate-800
                overflow-hidden
              ">
                <div className="
                  h-full
                  w-1/2
                  rounded-full
                  bg-gradient-to-r
                  from-cyan-400
                  via-blue-500
                  to-purple-600
                  animate-pulse
                " />
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="
      min-h-screen
      bg-slate-50
      text-slate-900
      dark:bg-[#020617]
      dark:text-white
      transition-colors
      duration-300
    ">
      <Sidebar />

      <main className="ml-72 min-h-screen">
        <div className="
          px-6
          sm:px-8
          lg:px-10
          py-8
          max-w-[1600px]
          mx-auto
        ">

          {/* PAGE HEADER */}
          <div className="
            flex
            flex-col
            xl:flex-row
            xl:items-center
            xl:justify-between
            gap-6
            mb-8
          ">
            <div>
              <div className="
                flex
                items-center
                gap-2
                text-sm
                font-semibold
                text-cyan-600
                dark:text-cyan-400
                mb-3
              ">
                <span className="
                  w-2
                  h-2
                  rounded-full
                  bg-emerald-500
                  dark:bg-emerald-400
                  animate-pulse
                " />
                AI UNIVERSITY INTELLIGENCE
              </div>

              <h1 className="
                text-4xl
                sm:text-5xl
                font-black
                tracking-tight
                text-slate-900
                dark:text-white
              ">
                University Comparison
              </h1>

              <p className="
                mt-3
                text-slate-600
                dark:text-slate-400
                text-base
                sm:text-lg
              ">
                Review and manage your AI-powered university comparisons.
              </p>
            </div>

            <Link
              to="/university-compare"
              className="
                inline-flex
                items-center
                justify-center
                gap-3
                rounded-2xl
                px-6
                py-4
                font-black
                text-white
                bg-gradient-to-r
                from-cyan-500
                via-blue-600
                to-purple-600
                shadow-xl
                shadow-blue-600/20
                transition-all
                duration-300
                hover:-translate-y-1
                hover:shadow-2xl
                hover:shadow-blue-500/30
              "
            >
              <span className="text-xl">＋</span>
              New Comparison
            </Link>
          </div>

          {/* HERO */}
          <section className="
            relative
            overflow-hidden
            rounded-[2rem]
            border
            border-blue-200
            dark:border-white/10
            bg-gradient-to-br
            from-blue-600
            via-indigo-600
            to-purple-700
            shadow-2xl
            shadow-blue-900/20
          ">
            <div className="
              absolute
              -top-32
              -right-24
              w-96
              h-96
              rounded-full
              bg-cyan-400/20
              blur-3xl
            " />

            <div className="
              absolute
              -bottom-40
              -left-24
              w-[30rem]
              h-[30rem]
              rounded-full
              bg-purple-400/20
              blur-3xl
            " />

            <div className="
              absolute
              top-1/2
              left-1/2
              -translate-x-1/2
              -translate-y-1/2
              w-96
              h-96
              rounded-full
              bg-white/5
              blur-3xl
            " />

            <div className="relative p-7 sm:p-10 lg:p-12">
              <div className="
                flex
                flex-col
                lg:flex-row
                lg:items-center
                lg:justify-between
                gap-10
              ">
                <div className="max-w-3xl">
                  <div className="
                    inline-flex
                    items-center
                    gap-2
                    px-4
                    py-2
                    rounded-full
                    bg-white/10
                    border
                    border-white/10
                    backdrop-blur-md
                    text-blue-100
                    text-sm
                    font-bold
                  ">
                    <span className="text-lg">🤖</span>
                    AI Research Workspace
                  </div>

                  <h2 className="
                    mt-6
                    text-4xl
                    sm:text-5xl
                    lg:text-6xl
                    font-black
                    tracking-tight
                    text-white
                    leading-tight
                  ">
                    Compare smarter.
                    <span className="
                      block
                      text-cyan-200
                    ">
                      Choose with confidence.
                    </span>
                  </h2>

                  <p className="
                    mt-6
                    max-w-2xl
                    text-base
                    sm:text-lg
                    leading-8
                    text-blue-100
                  ">
                    Your university research history is organized here,
                    allowing you to revisit AI-powered comparisons whenever
                    you need them.
                  </p>
                </div>

                <div className="shrink-0">
                  <div className="
                    w-28
                    h-28
                    sm:w-32
                    sm:h-32
                    rounded-[2rem]
                    bg-white/10
                    border
                    border-white/20
                    backdrop-blur-xl
                    flex
                    items-center
                    justify-center
                    shadow-2xl
                  ">
                    <span className="text-6xl">🎓</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* STAT CARDS */}
          <section className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5 mt-7">
            <StatCard
              icon="🏛️"
              label="Total Comparisons"
              value={comparisons.length}
              description="AI reports generated"
              iconClass="from-blue-500/20 to-cyan-500/10 border-blue-400/20"
            />

            <StatCard
              icon="🎓"
              label="Universities Compared"
              value={comparisons.length * 2}
              description="Across your research"
              iconClass="from-indigo-500/20 to-blue-500/10 border-indigo-400/20"
            />

            <StatCard
              icon="🏆"
              label="Winning Results"
              value={
                comparisons.filter(
                  (item) =>
                    getWinnerName(item.winner)
                ).length
              }
              description="AI recommendations"
              iconClass="from-emerald-500/20 to-teal-500/10 border-emerald-400/20"
            />

            <StatCard
              icon="🤖"
              label="AI Reports"
              value={comparisons.length}
              description="Available to revisit"
              iconClass="from-purple-500/20 to-fuchsia-500/10 border-purple-400/20"
            />
          </section>

          {/* SEARCH + FILTER */}
          <section className="
            mt-8
            rounded-3xl
            bg-white
            dark:bg-[#0f172a]
            border
            border-slate-200
            dark:border-slate-800
            shadow-xl
            transition-colors
            duration-300
          ">
            <div className="p-5 sm:p-6">
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="relative flex-1">
                  <span className="
                    absolute
                    left-5
                    top-1/2
                    -translate-y-1/2
                    text-xl
                    text-slate-400
                  ">
                    🔍
                  </span>

                  <input
                    type="text"
                    value={search}
                    onChange={(e) =>
                      setSearch(e.target.value)
                    }
                    placeholder="Search universities or winners..."
                    className="
                      w-full
                      h-14
                      rounded-2xl
                      border
                      border-slate-300
                      dark:border-slate-700
                      bg-slate-50
                      dark:bg-slate-950/70
                      pl-13
                      pr-5
                      text-slate-900
                      dark:text-white
                      placeholder:text-slate-400
                      dark:placeholder:text-slate-500
                      outline-none
                      transition
                      focus:border-blue-500
                      focus:ring-4
                      focus:ring-blue-500/10
                    "
                  />
                </div>

                <div className="lg:w-64">
                  <select
                    value={sortBy}
                    onChange={(e) =>
                      setSortBy(e.target.value)
                    }
                    className="
                      w-full
                      h-14
                      rounded-2xl
                      border
                      border-slate-300
                      dark:border-slate-700
                      bg-slate-50
                      dark:bg-slate-950/70
                      px-5
                      text-slate-900
                      dark:text-white
                      font-semibold
                      outline-none
                      focus:border-blue-500
                      focus:ring-4
                      focus:ring-blue-500/10
                    "
                  >
                    <option value="latest">
                      Latest comparisons
                    </option>
                    <option value="university">
                      University name
                    </option>
                    <option value="winner">
                      Winner
                    </option>
                  </select>
                </div>
              </div>

              <div className="
                flex
                flex-col
                sm:flex-row
                sm:items-center
                sm:justify-between
                gap-3
                mt-5
              ">
                <p className="
                  text-sm
                  text-slate-600
                  dark:text-slate-500
                ">
                  Showing{" "}
                  <span className="
                    font-bold
                    text-slate-900
                    dark:text-white
                  ">
                    {filteredComparisons.length}
                  </span>
                  {" "}of{" "}
                  <span className="
                    font-bold
                    text-slate-900
                    dark:text-white
                  ">
                    {comparisons.length}
                  </span>
                  {" "}comparisons
                </p>

                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="
                      text-sm
                      font-bold
                      text-cyan-600
                      dark:text-cyan-400
                      hover:text-cyan-500
                      dark:hover:text-cyan-300
                      transition
                    "
                  >
                    Clear search
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* EMPTY STATE */}
          {filteredComparisons.length === 0 && (
            <section className="
              mt-8
              rounded-[2rem]
              bg-white
              dark:bg-[#0f172a]
              border
              border-slate-200
              dark:border-slate-800
              shadow-xl
              p-10
              sm:p-16
              text-center
              transition-colors
              duration-300
            ">
              <div className="
                mx-auto
                w-24
                h-24
                rounded-3xl
                bg-gradient-to-br
                from-blue-500/20
                to-purple-500/20
                border
                border-blue-500/20
                flex
                items-center
                justify-center
                text-5xl
              ">
                {comparisons.length === 0 ? "🏛️" : "🔎"}
              </div>

              <h2 className="
                mt-7
                text-3xl
                sm:text-4xl
                font-black
                text-slate-900
                dark:text-white
              ">
                {comparisons.length === 0
                  ? "Your comparison workspace is empty"
                  : "No comparisons found"}
              </h2>

              <p className="
                mt-4
                max-w-xl
                mx-auto
                text-slate-600
                dark:text-slate-400
                leading-7
              ">
                {comparisons.length === 0
                  ? "Start comparing universities to build your personalized research history. Every AI report will appear here."
                  : "We couldn't find a university matching your search. Try a different name."}
              </p>

              {comparisons.length === 0 && (
                <Link
                  to="/university-compare"
                  className="
                    inline-flex
                    items-center
                    gap-2
                    mt-8
                    rounded-2xl
                    bg-gradient-to-r
                    from-blue-600
                    to-purple-600
                    px-7
                    py-4
                    text-white
                    font-black
                    shadow-lg
                    shadow-blue-600/20
                    transition-all
                    hover:-translate-y-1
                  "
                >
                  Compare Universities
                  <span>→</span>
                </Link>
              )}
            </section>
          )}

          {/* COMPARISON GRID */}
          {filteredComparisons.length > 0 && (
            <section className="mt-8 grid xl:grid-cols-2 gap-6">
              {filteredComparisons.map(
                (comparison, index) => (
                  <ComparisonCard
                    key={
                      comparison.id ||
                      `${index}-${getUniversityName(
                        comparison.university1
                      )}`
                    }
                    comparison={comparison}
                    index={index}
                    deleting={
                      deletingId ===
                      comparison.id
                    }
                    onDelete={handleDelete}
                    formatDate={formatDate}
                  />
                )
              )}
            </section>
          )}

          {/* BOTTOM CTA */}
          {comparisons.length > 0 && (
            <section className="
              mt-10
              overflow-hidden
              rounded-[2rem]
              bg-gradient-to-r
              from-blue-600
              via-indigo-600
              to-purple-700
              shadow-2xl
            ">
              <div className="relative p-8 sm:p-10">
                <div className="
                  absolute
                  -right-20
                  -top-20
                  w-72
                  h-72
                  rounded-full
                  bg-white/10
                  blur-3xl
                " />

                <div className="
                  relative
                  flex
                  flex-col
                  md:flex-row
                  md:items-center
                  md:justify-between
                  gap-8
                ">
                  <div>
                    <p className="
                      text-blue-100
                      text-sm
                      font-bold
                      uppercase
                      tracking-wider
                    ">
                      Continue your research
                    </p>

                    <h2 className="
                      mt-2
                      text-3xl
                      sm:text-4xl
                      font-black
                      text-white
                    ">
                      Compare your next universities.
                    </h2>

                    <p className="
                      mt-3
                      max-w-2xl
                      text-blue-100
                      leading-7
                    ">
                      Use AI-powered insights to evaluate universities
                      across academics, opportunities, cost, fit and
                      admissions.
                    </p>
                  </div>

                  <Link
                    to="/university-compare"
                    className="
                      shrink-0
                      inline-flex
                      items-center
                      justify-center
                      gap-2
                      rounded-2xl
                      bg-white
                      px-7
                      py-4
                      font-black
                      text-blue-700
                      shadow-xl
                      transition-all
                      hover:-translate-y-1
                    "
                  >
                    Start Comparing
                    <span>→</span>
                  </Link>
                </div>
              </div>
            </section>
          )}

          {/* FOOTER */}
          <div className="py-10 text-center">
            <p className="
              text-sm
              text-slate-500
              dark:text-slate-600
            ">
              EduBridgeAI · Intelligent University Research
            </p>
          </div>

        </div>
      </main>
    </div>
  );
}

/* ============================================================
   STAT CARD
============================================================ */

function StatCard({
  icon,
  label,
  value,
  description,
  iconClass,
}) {
  return (
    <div className="
      group
      rounded-3xl
      bg-white
      dark:bg-[#0f172a]
      border
      border-slate-200
      dark:border-slate-800
      p-6
      shadow-xl
      transition-all
      duration-300
      hover:-translate-y-1
      hover:border-blue-300
      dark:hover:border-slate-700
      hover:shadow-2xl
    ">
      <div className="flex items-start justify-between">
        <div
          className={`
            w-12
            h-12
            rounded-2xl
            bg-gradient-to-br
            ${iconClass}
            border
            flex
            items-center
            justify-center
            text-2xl
          `}
        >
          {icon}
        </div>

        <span className="
          text-[10px]
          font-black
          text-slate-400
          dark:text-slate-600
          uppercase
          tracking-widest
        ">
          EduBridgeAI
        </span>
      </div>

      <p className="
        mt-6
        text-sm
        font-semibold
        text-slate-600
        dark:text-slate-400
      ">
        {label}
      </p>

      <p className="
        mt-1
        text-4xl
        font-black
        text-slate-900
        dark:text-white
      ">
        {value}
      </p>

      <p className="
        mt-2
        text-sm
        text-slate-500
        dark:text-slate-500
      ">
        {description}
      </p>
    </div>
  );
}

/* ============================================================
   COMPARISON CARD
============================================================ */

function ComparisonCard({
  comparison,
  index,
  deleting,
  onDelete,
  formatDate,
}) {
  const university1 = comparison.university1;
  const university2 = comparison.university2;

  const university1Name =
    getUniversityName(university1);

  const university2Name =
    getUniversityName(university2);

  const winnerName =
    getWinnerName(comparison.winner);

  return (
    <article className="
      group
      overflow-hidden
      rounded-[2rem]
      bg-white
      dark:bg-[#0f172a]
      border
      border-slate-200
      dark:border-slate-800
      shadow-xl
      transition-all
      duration-300
      hover:-translate-y-1
      hover:border-blue-300
      dark:hover:border-blue-500/30
      hover:shadow-2xl
      hover:shadow-blue-950/20
    ">
      {/* HEADER */}
      <div className="
        relative
        overflow-hidden
        bg-gradient-to-br
        from-slate-800
        via-blue-800
        to-indigo-900
        dark:from-slate-950
        dark:via-blue-950
        dark:to-indigo-950
        p-6
        sm:p-7
      ">
        <div className="
          absolute
          -right-10
          -top-10
          w-40
          h-40
          rounded-full
          bg-blue-500/20
          blur-3xl
        " />

        <div className="
          absolute
          -left-10
          -bottom-16
          w-40
          h-40
          rounded-full
          bg-purple-500/10
          blur-3xl
        " />

        <div className="
          relative
          flex
          items-center
          justify-between
          gap-4
        ">
          <div className="flex items-center gap-3">
            <div className="
              w-11
              h-11
              rounded-2xl
              bg-white/10
              border
              border-white/10
              flex
              items-center
              justify-center
              text-xl
            ">
              🏛️
            </div>

            <div>
              <p className="
                text-xs
                font-bold
                uppercase
                tracking-widest
                text-cyan-200
              ">
                AI Comparison
              </p>

              <p className="
                mt-1
                text-sm
                text-blue-100
                dark:text-slate-400
              ">
                Report #{String(index + 1).padStart(2, "0")}
              </p>
            </div>
          </div>

          <span className="
            px-3
            py-1.5
            rounded-full
            bg-emerald-400/10
            border
            border-emerald-400/20
            text-emerald-200
            text-xs
            font-bold
          ">
            Completed
          </span>
        </div>
      </div>

      {/* BODY */}
      <div className="p-6 sm:p-7">
        <div className="
          grid
          grid-cols-[1fr_auto_1fr]
          items-center
          gap-4
        ">
          <UniversityBlock university={university1} />

          <div className="flex flex-col items-center">
            <div className="
              w-11
              h-11
              rounded-full
              bg-slate-100
              dark:bg-slate-800
              border
              border-slate-200
              dark:border-slate-700
              flex
              items-center
              justify-center
              text-xs
              font-black
              text-slate-500
              dark:text-slate-400
            ">
              VS
            </div>
          </div>

          <UniversityBlock
            university={university2}
            align="right"
          />
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <UniversityMiniInfo
            label="Academic Strength"
            value={university1?.academicStrength}
          />

          <UniversityMiniInfo
            label="Research"
            value={university1?.research}
          />
        </div>

        {/* WINNER */}
        <div className="
          mt-7
          rounded-2xl
          border
          border-emerald-500/20
          bg-emerald-500/5
          p-5
        ">
          <div className="
            flex
            items-center
            justify-between
            gap-4
          ">
            <div className="min-w-0">
              <p className="
                text-xs
                font-bold
                uppercase
                tracking-wider
                text-emerald-500
                dark:text-emerald-400
              ">
                AI Recommendation
              </p>

              <p className="
                mt-2
                text-lg
                font-black
                text-slate-900
                dark:text-white
                break-words
              ">
                {winnerName || "No winner specified"}
              </p>
            </div>

            <div className="
              w-11
              h-11
              shrink-0
              rounded-xl
              bg-emerald-500
              text-white
              flex
              items-center
              justify-center
              text-xl
              shadow-lg
              shadow-emerald-500/20
            ">
              🏆
            </div>
          </div>
        </div>

        {/* METADATA */}
        <div className="
          mt-6
          flex
          items-center
          justify-between
          gap-4
        ">
          <div className="
            flex
            items-center
            gap-2
            text-sm
            text-slate-500
          ">
            <span>🕒</span>
            <span>
              {formatDate(comparison.createdAt)}
            </span>
          </div>

          <div className="
            flex
            items-center
            gap-2
            text-sm
            font-semibold
            text-cyan-600
            dark:text-cyan-400
          ">
            <span>🤖</span>
            AI Report
          </div>
        </div>

        {/* ACTIONS */}
        <div className="
          mt-6
          grid
          grid-cols-[1fr_auto]
          gap-3
        ">
          <Link
            to={`/university-comparison/${comparison.id}`}
            className="
              flex
              items-center
              justify-center
              gap-2
              rounded-2xl
              bg-gradient-to-r
              from-blue-600
              to-indigo-600
              hover:from-blue-500
              hover:to-indigo-500
              text-white
              py-3.5
              font-black
              shadow-lg
              shadow-blue-600/20
              transition-all
              hover:-translate-y-0.5
            "
          >
            View Full Report
            <span>→</span>
          </Link>

          <button
            onClick={() => onDelete(comparison.id)}
            disabled={deleting}
            title="Delete comparison"
            className="
              w-14
              rounded-2xl
              border
              border-red-500/20
              bg-red-500/5
              text-red-500
              dark:text-red-400
              hover:bg-red-500/10
              hover:border-red-500/30
              disabled:opacity-50
              transition
              font-bold
            "
          >
            {deleting ? (
              <span className="
                inline-block
                w-5
                h-5
                border-2
                border-red-400
                border-t-transparent
                rounded-full
                animate-spin
              " />
            ) : (
              "🗑️"
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

/* ============================================================
   UNIVERSITY BLOCK
============================================================ */

function UniversityBlock({
  university,
  align = "left",
}) {
  const name =
    getUniversityName(university);

  const location =
    typeof university === "object"
      ? university?.location
      : null;

  const score =
    typeof university === "object"
      ? university?.overallScore
      : null;

  return (
    <div
      className={
        align === "right"
          ? "text-right min-w-0"
          : "text-left min-w-0"
      }
    >
      <div
        className={`
          w-12
          h-12
          rounded-2xl
          bg-blue-500/10
          border
          border-blue-500/10
          flex
          items-center
          justify-center
          text-xl
          mb-3
          ${align === "right" ? "ml-auto" : ""}
        `}
      >
        🎓
      </div>

      <p className="
        text-xs
        font-bold
        uppercase
        tracking-wider
        text-slate-500
      ">
        University
      </p>

      <h3 className="
        mt-1
        text-lg
        sm:text-xl
        font-black
        text-slate-900
        dark:text-white
        break-words
      ">
        {name}
      </h3>

      {location && (
        <p className="
          mt-1
          text-xs
          text-slate-500
          break-words
        ">
          📍 {String(location)}
        </p>
      )}

      {score !== null &&
        score !== undefined && (
          <div className="
            mt-3
            inline-flex
            items-center
            gap-2
            px-3
            py-1.5
            rounded-full
            bg-blue-500/10
            border
            border-blue-500/20
            text-xs
            font-bold
            text-blue-600
            dark:text-blue-300
          ">
            <span>⭐</span>
            Score: {String(score)}
          </div>
        )}
    </div>
  );
}

/* ============================================================
   UNIVERSITY MINI INFO
============================================================ */

function UniversityMiniInfo({
  label,
  value,
}) {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return null;
  }

  let displayValue = value;

  if (typeof value === "object") {
    displayValue =
      value.name ||
      value.value ||
      JSON.stringify(value);
  }

  return (
    <div className="
      rounded-2xl
      bg-slate-50
      dark:bg-slate-950/60
      border
      border-slate-200
      dark:border-slate-800
      p-3
    ">
      <p className="
        text-[10px]
        font-bold
        uppercase
        tracking-wider
        text-slate-500
        dark:text-slate-600
      ">
        {label}
      </p>

      <p className="
        mt-1
        text-xs
        font-semibold
        text-slate-700
        dark:text-slate-300
        line-clamp-2
      ">
        {String(displayValue)}
      </p>
    </div>
  );
}