const mongoose = require("mongoose");

const monthlyContributionSchema = new mongoose.Schema(
  {
    player: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player",
      required: true,
    },
    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    year: {
      type: Number,
      required: true,
      min: 2020,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    contributedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure only one contribution per player per month/year
monthlyContributionSchema.index({ player: 1, month: 1, year: 1 }, { unique: true });

// Sort by year descending, then month descending by default
monthlyContributionSchema.pre(/^find/, function (next) {
  this.sort({ year: -1, month: -1 });
  next();
});

module.exports = mongoose.model("MonthlyContribution", monthlyContributionSchema);
