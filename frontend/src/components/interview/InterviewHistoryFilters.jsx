const universities = [
  "All",
  "Harvard",
  "MIT",
  "Stanford",
  "Princeton",
  "Yale",
  "General College Interview",
];

const sortOptions = [
  "Newest",
  "Oldest",
  "Highest Score",
  "Lowest Score",
];

export default function InterviewHistoryFilters({
  search,
  setSearch,
  filter,
  setFilter,
  sort,
  setSort,
}) {
  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm transition-colors duration-300 dark:border-slate-800 dark:bg-slate-900">
      {/* Decorative glow */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-blue-500/5 blur-3xl dark:bg-blue-500/10" />

      <div className="relative p-6 lg:p-7">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl dark:bg-blue-950/30">
              🔎
            </div>

            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Find an interview
              </h2>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Search, filter, and organize your interview sessions.
              </p>
            </div>
          </div>

          <div className="hidden rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 sm:block">
            {filter === "All" ? "All universities" : filter}
          </div>
        </div>

        {/* Controls */}
        <div className="grid gap-5 lg:grid-cols-3">
          {/* Search */}
          <div>
            <label
              htmlFor="interview-history-search"
              className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Search
            </label>

            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg">
                🔍
              </span>

              <input
                id="interview-history-search"
                type="text"
                placeholder="Search university..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="
                  w-full
                  rounded-2xl
                  border
                  border-slate-200
                  bg-slate-50
                  py-3.5
                  pl-11
                  pr-4
                  text-sm
                  font-semibold
                  text-slate-900
                  outline-none
                  transition-all
                  duration-200
                  placeholder:text-slate-400
                  hover:border-slate-300
                  focus:border-blue-500
                  focus:bg-white
                  focus:ring-4
                  focus:ring-blue-500/10
                  dark:border-slate-700
                  dark:bg-slate-800
                  dark:text-white
                  dark:placeholder:text-slate-500
                  dark:hover:border-slate-600
                  dark:focus:border-blue-500
                  dark:focus:bg-slate-800
                "
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-sm text-slate-400 transition hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200"
                >
                  ×
                </button>
              )}
            </div>
          </div>

          {/* University filter */}
          <div>
            <label
              htmlFor="interview-university-filter"
              className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              University
            </label>

            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg">
                🎓
              </span>

              <select
                id="interview-university-filter"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="
                  w-full
                  appearance-none
                  rounded-2xl
                  border
                  border-slate-200
                  bg-slate-50
                  px-11
                  py-3.5
                  pr-10
                  text-sm
                  font-semibold
                  text-slate-900
                  outline-none
                  transition-all
                  duration-200
                  hover:border-slate-300
                  focus:border-blue-500
                  focus:bg-white
                  focus:ring-4
                  focus:ring-blue-500/10
                  dark:border-slate-700
                  dark:bg-slate-800
                  dark:text-white
                  dark:hover:border-slate-600
                  dark:focus:border-blue-500
                  dark:focus:bg-slate-800
                "
              >
                {universities.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                ▾
              </span>
            </div>
          </div>

          {/* Sort */}
          <div>
            <label
              htmlFor="interview-sort"
              className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Sort by
            </label>

            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg">
                ↕️
              </span>

              <select
                id="interview-sort"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="
                  w-full
                  appearance-none
                  rounded-2xl
                  border
                  border-slate-200
                  bg-slate-50
                  px-11
                  py-3.5
                  pr-10
                  text-sm
                  font-semibold
                  text-slate-900
                  outline-none
                  transition-all
                  duration-200
                  hover:border-slate-300
                  focus:border-blue-500
                  focus:bg-white
                  focus:ring-4
                  focus:ring-blue-500/10
                  dark:border-slate-700
                  dark:bg-slate-800
                  dark:text-white
                  dark:hover:border-slate-600
                  dark:focus:border-blue-500
                  dark:focus:bg-slate-800
                "
              >
                {sortOptions.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                ▾
              </span>
            </div>
          </div>
        </div>

        {/* Active filters */}
        {(search || filter !== "All" || sort !== "Newest") && (
          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-5 dark:border-slate-800">
            <span className="mr-1 text-xs font-bold uppercase tracking-wider text-slate-400">
              Active:
            </span>

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 transition hover:bg-blue-100 dark:border-blue-900/40 dark:bg-blue-950/30 dark:text-blue-400"
              >
                Search: {search}
                <span>×</span>
              </button>
            )}

            {filter !== "All" && (
              <button
                type="button"
                onClick={() => setFilter("All")}
                className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-900/40 dark:bg-indigo-950/30 dark:text-indigo-400"
              >
                {filter}
                <span>×</span>
              </button>
            )}

            {sort !== "Newest" && (
              <button
                type="button"
                onClick={() => setSort("Newest")}
                className="inline-flex items-center gap-2 rounded-full border border-violet-100 bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-700 transition hover:bg-violet-100 dark:border-violet-900/40 dark:bg-violet-950/30 dark:text-violet-400"
              >
                {sort}
                <span>×</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setFilter("All");
                setSort("Newest");
              }}
              className="ml-auto text-xs font-bold text-slate-400 transition hover:text-red-500"
            >
              Clear all
            </button>
          </div>
        )}
      </div>
    </section>
  );
}