import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";

import { auth } from "../firebase";
import { getRecommendation } from "../services/recommendationService";

import AIResultCard from "../components/AIResultCard";

export default function RecommendationDetails() {
  const { id } = useParams();

  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecommendation();
  }, []);

  async function loadRecommendation() {
    try {
      const data = await getRecommendation(
        auth.currentUser.uid,
        id
      );

      setRecommendation(data);

    } catch (error) {

      console.error(error);

      toast.error("Unable to load recommendation.");

    } finally {

      setLoading(false);

    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-3xl font-bold">
          Loading Recommendation...
        </h1>
      </div>
    );
  }

  if (!recommendation) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-3xl font-bold">
          Recommendation Not Found
        </h1>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-8">

      <div className="max-w-7xl mx-auto">

        <AIResultCard
          title="🎓 AI College Recommendation"
          subtitle={`Generated for ${
            recommendation.profile?.fullName || "Student"
          }`}
          content={recommendation.report}
        />

      </div>

    </div>
  );
}