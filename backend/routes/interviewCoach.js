const express = require("express");

const router = express.Router();

const {
  evaluate,
  finalize,
} = require("../controllers/interviewCoachController");

// Evaluate one answer
router.post("/", evaluate);

// Generate final interview summary
router.post("/finalize", finalize);

module.exports = router;