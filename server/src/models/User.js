const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    height: {
      type: Number, // in inches
      default: null,
    },
    weight: {
      type: Number, // in lbs
      default: null,
    },
    goalWeight: {
      type: Number,
      default: null,
    },
    activityLevel: {
      type: String,
      enum: ["sedentary", "light", "moderate", "active"],
      default: "sedentary",
    },
    fitnessGoal: {
      type: String,
      enum: ["lose_weight", "build_muscle", "general_fitness"],
      default: "general_fitness",
    },
    onboardingComplete: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
