const MonthlyContribution = require("../models/MonthlyContribution");

// Get all contributions for a specific player, sorted by oldest to latest
const getContributionsByPlayer = async (req, res) => {
  try {
    const { playerId } = req.params;
    const contributions = await MonthlyContribution.find({ player: playerId })
      .sort({ year: 1, month: 1 }) // Oldest to latest
      .populate("player", "name jerseyNumber")
      .populate("contributedBy", "name");

    res.json(contributions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Create a new monthly contribution
const createContribution = async (req, res) => {
  try {
    const { playerId } = req.params;
    const { month, year, amount, description } = req.body;

    const contribution = new MonthlyContribution({
      player: playerId,
      month,
      year,
      amount,
      description,
      contributedBy: req.user._id,
    });

    const newContribution = await contribution.save();
    res.status(201).json(newContribution);
  } catch (err) {
    if (err.code === 11000) {
      res.status(400).json({ message: "Contribution for this month/year already exists" });
    } else {
      res.status(500).json({ message: err.message });
    }
  }
};

// Update a contribution
const updateContribution = async (req, res) => {
  try {
    const { id } = req.params;
    const { month, year, amount, description } = req.body;

    const contribution = await MonthlyContribution.findById(id);
    if (!contribution) return res.status(404).json({ message: "Contribution not found" });

    contribution.month = month;
    contribution.year = year;
    contribution.amount = amount;
    contribution.description = description;

    const updated = await contribution.save();
    res.json(updated);
  } catch (err) {
    if (err.code === 11000) {
      res.status(400).json({ message: "Contribution for this month/year already exists" });
    } else {
      res.status(500).json({ message: err.message });
    }
  }
};

// Delete a contribution
const deleteContribution = async (req, res) => {
  try {
    const { id } = req.params;
    const contribution = await MonthlyContribution.findByIdAndDelete(id);

    if (!contribution) return res.status(404).json({ message: "Contribution not found" });

    res.json({ message: "Contribution deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all contributions (admin)
const getAllContributions = async (req, res) => {
  try {
    const contributions = await MonthlyContribution.find()
      .sort({ year: -1, month: -1 })
      .populate("player", "name jerseyNumber")
      .populate("contributedBy", "name");
    res.json(contributions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getContributionsByPlayer,
  createContribution,
  updateContribution,
  deleteContribution,
  getAllContributions,
};
