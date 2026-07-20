const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const chatRoutes = require("./routes/chat");
const essayRoutes = require("./routes/essay");
const resumeRoutes = require("./routes/resume");
const collegeMatcherRoutes = require("./routes/collegeMatcher");
const actionPlanRoutes = require("./routes/actionPlan");
const admissionPredictorRoutes = require("./routes/admissionPredictor");
const collegeRecommendationRoute = require("./routes/collegeRecommendation");
const scholarshipRoutes = require("./routes/scholarships");
const scholarshipFinderRoute = require("./routes/scholarshipFinder");
const interviewCoachRoutes = require("./routes/interviewCoach");
const universityComparisonRoutes = require("./routes/universityComparison");

app.use("/chat", chatRoutes);

app.use("/review-essay", essayRoutes);

app.use("/resume-review", resumeRoutes);

app.use("/college-match", collegeMatcherRoutes);

app.use("/action-plan", actionPlanRoutes);

app.use("/admission-predictor", admissionPredictorRoutes);

app.use("/college-recommendation", collegeRecommendationRoute);

app.use("/scholarships", scholarshipRoutes);

app.use("/scholarship-finder", scholarshipFinderRoute);

app.use("/interview-coach", interviewCoachRoutes);

app.use("/university-comparison", universityComparisonRoutes);

app.get("/", (req, res) => {
  res.send("EduBridgeAI Backend Running 🚀");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});