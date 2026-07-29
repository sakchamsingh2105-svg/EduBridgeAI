import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { auth } from "../firebase";

import {
  getEssayHistory,
  deleteEssay,
} from "../services/essayService";

import toast from "react-hot-toast";

import LoadingSpinner from "../components/ui/LoadingSpinner";
import Button from "../components/ui/Button";

export default function EssayHistory() {
  const navigate = useNavigate();

  const [essays, setEssays] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("latest");

  useEffect(() => {
    loadEssays();
  }, []);

  async function loadEssays() {
    if (!auth.currentUser) {
      setLoading(false);
      return;
    }

    try {
      const data = await getEssayHistory(auth.currentUser.uid);
      setEssays(data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load essay history.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    if (
      !window.confirm(
        "Delete this essay review?"
      )
    )
      return;

    try {
      await deleteEssay(auth.currentUser.uid, id);

      setEssays((prev) =>
        prev.filter((essay) => essay.id !== id)
      );

      toast.success("Essay deleted.");
    } catch (error) {
      console.error(error);
      toast.error("Delete failed.");
    }
  }

  const filteredEssays = useMemo(() => {
    let data = [...essays];

    if (search.trim()) {
      data = data.filter((essay) => {
        const text = (
          essay.summary ||
          essay.finalVerdict ||
          essay.feedback ||
          ""
        ).toLowerCase();

        return text.includes(search.toLowerCase());
      });
    }

    if (sortBy === "score") {
      data.sort(
        (a, b) =>
          (b.overallScore || b.score || 0) -
          (a.overallScore || a.score || 0)
      );
    }

    return data;
  }, [essays, search, sortBy]);

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-slate-100 dark:bg-slate-950">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors duration-300 p-8">

      <div className="max-w-7xl mx-auto">

        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl shadow-xl text-white p-10 mb-8">

          <h1 className="text-5xl font-bold">
            📝 Essay History
          </h1>

          <p className="mt-4 text-blue-100 text-lg">
            Browse every AI essay review you've generated.
          </p>

        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-6 mb-8">

          <div className="grid md:grid-cols-2 gap-4">

            <input
              type="text"
              placeholder="Search essays..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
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
                px-4
                py-3
              "
            />

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value)
              }
              className="
                rounded-xl
                border
                border-slate-300
                dark:border-slate-700
                bg-white
                dark:bg-slate-800
                text-slate-900
                dark:text-white
                px-4
                py-3
              "
            >
              <option value="latest">
                Latest
              </option>

              <option value="score">
                Highest Score
              </option>

            </select>

          </div>

        </div>
                {filteredEssays.length === 0 ? (

          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-16 text-center">

            <div className="text-7xl mb-6">
              📝
            </div>

            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">

              {essays.length === 0
                ? "No Essay Reviews Yet"
                : "No Matching Essays"}

            </h2>

            <p className="mt-4 text-slate-600 dark:text-slate-400 text-lg">

              {essays.length === 0
                ? "Generate your first essay review to see it here."
                : "Try another search keyword."}

            </p>

          </div>

        ) : (

          <div className="grid gap-8">

            {filteredEssays.map((essay) => (

              <div
                key={essay.id}
                className="
                  bg-white
                  dark:bg-slate-900
                  rounded-3xl
                  shadow-xl
                  border
                  border-slate-200
                  dark:border-slate-700
                  p-8
                  hover:shadow-2xl
                  transition
                "
              >

                <div className="flex flex-col lg:flex-row justify-between lg:items-start gap-6">

                  <div>

                    <h2 className="text-3xl font-bold text-blue-600 dark:text-blue-400">

                      Essay Review

                    </h2>

                    <p className="mt-3 text-slate-500 dark:text-slate-400">

                      🕒{" "}
                      {essay.createdAt
                        ? new Date(
                            essay.createdAt.seconds
                              ? essay.createdAt.seconds * 1000
                              : essay.createdAt
                          ).toLocaleString()
                        : "Unknown"}

                    </p>

                  </div>

                  <div className="text-center">

                    <p className="text-slate-500 dark:text-slate-400">

                      Overall Score

                    </p>

                    <h2 className="text-5xl font-bold text-green-600 dark:text-green-400 mt-2">

                      {essay.overallScore ??
                        essay.score ??
                        "--"}

                    </h2>

                  </div>

                </div>

                <div className="mt-8 border-t border-slate-200 dark:border-slate-700 pt-6">

                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">

                    📝 Summary

                  </h3>

                  <p className="leading-8 text-slate-700 dark:text-slate-300">

                    {essay.summary ||
                      essay.finalVerdict ||
                      "Click below to read the complete AI feedback."}

                  </p>

                </div>

                <div className="flex flex-wrap gap-4 mt-8">

                  <Button
                    onClick={() =>
                      navigate(`/essay/${essay.id}`)
                    }
                  >
                    View Details
                  </Button>

                  <Button
                    variant="danger"
                    onClick={() =>
                      handleDelete(essay.id)
                    }
                  >
                    Delete
                  </Button>

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

    </div>

  );

}