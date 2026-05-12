const mongoose = require("mongoose");

const exerciseSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    sets: { type: Number, default: null },
    reps: { type: Number, default: null },
    duration: { type: String, default: null },
    muscleGroups: [{ type: String }],
  },
  { _id: false }
);

const daySchema = new mongoose.Schema(
  {
    day: { type: String, required: true },
    exercises: [exerciseSchema],
  },
  { _id: false }
);

const weekSchema = new mongoose.Schema(
  {
    weekNumber: { type: Number, required: true },
    days: [daySchema],
  },
  { _id: false }
);

const fitnessPlanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    planName: {
      type: String,
      required: true,
    },
    dailyCalorieTarget: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "completed"],
      default: "active",
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    weeks: [weekSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("FitnessPlan", fitnessPlanSchema);
