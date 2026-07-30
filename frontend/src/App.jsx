import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Settings from "./pages/Settings";
import Notifications from "./pages/Notifications";
import NotFound from "./pages/NotFound";

import Chat from "./pages/Chat";

import EssayReviewer from "./pages/EssayReviewer";
import EssayHistory from "./pages/EssayHistory";
import EssayDetails from "./pages/EssayDetails";

import ResumeAnalyzer from "./pages/ResumeAnalyzer";
import ResumeHistory from "./pages/ResumeHistory";
import ResumeDetails from "./pages/ResumeDetails";

import CollegeMatcher from "./pages/CollegeMatcher";
import CollegeRecommendation from "./pages/CollegeRecommendation";
import RecommendationHistory from "./pages/RecommendationHistory";
import RecommendationDetails from "./pages/RecommendationDetails";

import ScholarshipFinder from "./pages/ScholarshipFinder";

import ActionPlan from "./pages/ActionPlan";
import AdmissionAnalytics from "./pages/AdmissionAnalytics";
import AdmissionPredictor from "./pages/AdmissionPredictor";

import Profile from "./pages/Profile";
import SavedUniversities from "./pages/SavedUniversities";

import ApplicationTracker from "./pages/ApplicationTracker";

import InterviewCoach from "./pages/InterviewCoach";
import InterviewHistory from "./pages/InterviewHistory";
import InterviewDetails from "./pages/InterviewDetails";

import UniversityCompare from "./pages/UniversityCompare";
import UniversityComparisonHistory from "./pages/UniversityComparisonHistory";
import UniversityComparisonDetails from "./pages/UniversityComparisonDetails";

import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ================= Public Routes ================= */}

        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* ================= Dashboard ================= */}

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        {/* ================= Settings ================= */}

<Route
  path="/settings"
  element={
    <ProtectedRoute>
      <Settings />
    </ProtectedRoute>
  }
/>

<Route
  path="/notifications"
  element={
    <ProtectedRoute>
      <Notifications />
    </ProtectedRoute>
  }
/>


        {/* ================= AI Teacher ================= */}

        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <Chat />
            </ProtectedRoute>
          }
        />

        {/* ================= Essay Reviewer ================= */}

        <Route
          path="/essay-reviewer"
          element={
            <ProtectedRoute>
              <EssayReviewer />
            </ProtectedRoute>
          }
        />

        <Route
          path="/essay-history"
          element={
            <ProtectedRoute>
              <EssayHistory />
            </ProtectedRoute>
          }
        />

        <Route
          path="/essay/:id"
          element={
            <ProtectedRoute>
              <EssayDetails />
            </ProtectedRoute>
          }
        />

        {/* ================= Resume Analyzer ================= */}

        <Route
          path="/resume"
          element={
            <ProtectedRoute>
              <ResumeAnalyzer />
            </ProtectedRoute>
          }
        />

        <Route
          path="/history"
          element={
            <ProtectedRoute>
              <ResumeHistory />
            </ProtectedRoute>
          }
        />

        {/* ================= Resume Details ================= */}
                <Route
          path="/resume/:id"
          element={
            <ProtectedRoute>
              <ResumeDetails />
            </ProtectedRoute>
          }
        />

        {/* ================= College Tools ================= */}

        <Route
          path="/college-matcher"
          element={
            <ProtectedRoute>
              <CollegeMatcher />
            </ProtectedRoute>
          }
        />

        <Route
          path="/college-recommendation"
          element={
            <ProtectedRoute>
              <CollegeRecommendation />
            </ProtectedRoute>
          }
        />

        <Route
          path="/recommendations"
          element={
            <ProtectedRoute>
              <RecommendationHistory />
            </ProtectedRoute>
          }
        />

        <Route
          path="/recommendation/:id"
          element={
            <ProtectedRoute>
              <RecommendationDetails />
            </ProtectedRoute>
          }
        />

        {/* ================= Scholarships ================= */}

        <Route
          path="/scholarships"
          element={
            <ProtectedRoute>
              <ScholarshipFinder />
            </ProtectedRoute>
          }
        />

        {/* ================= Admission ================= */}

        <Route
          path="/admission-predictor"
          element={
            <ProtectedRoute>
              <AdmissionPredictor />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admission-analytics"
          element={
            <ProtectedRoute>
              <AdmissionAnalytics />
            </ProtectedRoute>
          }
        />

        <Route
          path="/action-plan"
          element={
            <ProtectedRoute>
              <ActionPlan />
            </ProtectedRoute>
          }
        />

        <Route
          path="/application-tracker"
          element={
            <ProtectedRoute>
              <ApplicationTracker />
            </ProtectedRoute>
          }
        />

        {/* ================= Profile ================= */}

        <Route
  path="/profile"
  element={<Profile />}
/>

        <Route
          path="/saved-universities"
          element={
            <ProtectedRoute>
              <SavedUniversities />
            </ProtectedRoute>
          }
        />

        {/* ================= Interview Coach ================= */}

        <Route
          path="/interview-coach"
          element={
            <ProtectedRoute>
              <InterviewCoach />
            </ProtectedRoute>
          }
        />

        <Route
          path="/interview-history"
          element={
            <ProtectedRoute>
              <InterviewHistory />
            </ProtectedRoute>
          }
        />

        <Route
          path="/interview/:id"
          element={
            <ProtectedRoute>
              <InterviewDetails />
            </ProtectedRoute>
          }
        />

        {/* ================= University Compare ================= */}

        <Route
          path="/university-compare"
          element={
            <ProtectedRoute>
              <UniversityCompare />
            </ProtectedRoute>
          }
        />

        <Route
          path="/university-comparison-history"
          element={
            <ProtectedRoute>
              <UniversityComparisonHistory />
            </ProtectedRoute>
          }
        />

        <Route
          path="/university-comparison/:id"
          element={
            <ProtectedRoute>
              <UniversityComparisonDetails />
            </ProtectedRoute>
          }
        />
<Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}