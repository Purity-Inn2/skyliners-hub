const express = require("express").Router();
const {
  getContributionsByPlayer,
  createContribution,
  updateContribution,
  deleteContribution,
  getAllContributions,
} = require("../controllers/monthlyContributionController");
const { protect } = require("../middleware/authMiddleware");
const { requireRole } = require("../middleware/roleMiddleware");

// Get all contributions (admin)
express.get("/", protect, requireRole("admin"), getAllContributions);

// Get contributions for a specific player
express.get("/player/:playerId", protect, getContributionsByPlayer);

// Create/update/delete contributions
express.post("/player/:playerId", protect, createContribution);
express.put("/:id", protect, updateContribution);
express.delete("/:id", protect, deleteContribution);

module.exports = express;
