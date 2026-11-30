
const express = require("express");
const router = express.Router();

const {
  aiAssistant,
  smartRecommendations,
  personalizedRecommendations,
} = require("../controllers/aiController");

// AI Assistant
router.post("/assistant", aiAssistant);

// Smart Book Recommendations
router.get("/recommendations", smartRecommendations);

// Personalized AI Recommendations
router.post(
  "/personalized-recommendations",
  personalizedRecommendations
);

module.exports = router;
