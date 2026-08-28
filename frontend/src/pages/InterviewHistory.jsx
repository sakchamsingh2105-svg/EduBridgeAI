import { useEffect, useMemo, useState } from "react";
import { auth, db } from "../firebase";

import {
  collection,
  getDocs,
  deleteDoc,
  doc,
} from "firebase/firestore";

import InterviewHistoryStats from "../components/interview/InterviewHistoryStats";
import InterviewHistoryFilters from "../components/interview/InterviewHistoryFilters";
import InterviewHistoryCard from "../components/interview/InterviewHistoryCard";
import InterviewHistoryEmpty from "../components/interview/InterviewHistoryEmpty";

export default function InterviewHistory() {
  const [interviews, setInterviews] = useState([]);

  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  const [filter, setFilter] = useState("All");

  const [sort, setSort] = useState("Newest");

  useEffect(() => {
    loadInterviews();
  }, []);

  async function loadInterviews() {
    try {
      if (!auth.currentUser) {
        setLoading(false);
        return;
      }

      const snapshot = await getDocs(
        collection(
          db,
          "users",
          auth.currentUser.uid,
          "interviews"
        )
      );

      const data = snapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
      }));

      setInterviews(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function deleteInterview(id) {
    if (!window.confirm("Delete this interview?")) return;

    await deleteDoc(
      doc(
        db,
        "users",
        auth.currentUser.uid,
        "interviews",
        id
      )
    );

    setInterviews((prev) =>
      prev.filter((item) => item.id !== id)
    );
  }

  const filteredInterviews = useMemo(() => {
    let data = [...interviews];

    if (search.trim()) {
      data = data.filter((item) =>
        item.university
          ?.toLowerCase()
          .includes(search.toLowerCase())
      );
    }

    if (filter !== "All") {
      data = data.filter(
        (item) => item.university === filter
      );
    }

    switch (sort) {
      case "Highest Score":
        data.sort(
          (a, b) =>
            (b.overallScore || 0) -
            (a.overallScore || 0)
        );
        break;

      case "Lowest Score":
        data.sort(
          (a, b) =>
            (a.overallScore || 0) -
            (b.overallScore || 0)
        );
        break;

      case "Oldest":
        data.sort((a, b) => {
          const da = a.createdAt?.toDate
            ? a.createdAt.toDate()
            : new Date(a.createdAt);

          const dbb = b.createdAt?.toDate
            ? b.createdAt.toDate()
            : new Date(b.createdAt);

          return da - dbb;
        });
        break;

      default:
        data.sort((a, b) => {
          const da = a.createdAt?.toDate
            ? a.createdAt.toDate()
            : new Date(a.createdAt);

          const dbb = b.createdAt?.toDate
            ? b.createdAt.toDate()
            : new Date(b.createdAt);

          return dbb - da;
        });
    }

    return data;
  }, [interviews, search, filter, sort]);

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors">

      <div className="max-w-7xl mx-auto p-8">

        <div className="mb-10">

          <h1 className="text-5xl font-bold text-slate-900 dark:text-white">
            🎤 Interview History
          </h1>

          <p className="mt-4 text-slate-500 dark:text-slate-400 text-lg">
            Review every AI interview you've completed.
          </p>

        </div>

        <InterviewHistoryStats
          interviews={interviews}
        />

        <InterviewHistoryFilters
          search={search}
          setSearch={setSearch}
          filter={filter}
          setFilter={setFilter}
          sort={sort}
          setSort={setSort}
        />

        {filteredInterviews.length === 0 ? (
          <InterviewHistoryEmpty />
        ) : (
          <div className="space-y-6">

            {filteredInterviews.map((item) => (
              <InterviewHistoryCard
                key={item.id}
                interview={item}
                onDelete={() =>
                  deleteInterview(item.id)
                }
              />
            ))}

          </div>
        )}

      </div>

    </div>
  );
}