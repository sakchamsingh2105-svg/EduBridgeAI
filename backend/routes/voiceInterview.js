const express = require("express");

const router = express.Router();

const {
  evaluate,
  finalize,
} = require("../controllers/voiceInterviewController");

// ============================================================
// VOICE INTERVIEW — EVALUATE ONE ANSWER
// ============================================================

router.post("/", evaluate);

// ============================================================
// VOICE INTERVIEW — FINAL INTERVIEW SUMMARY
// ============================================================

router.post("/finalize", finalize);

module.exports = router;