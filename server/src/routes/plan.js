const express = require("express");
const FitnessPlan = require("../models/FitnessPlan");
const WeeklyCheckIn = require("../models/WeeklyCheckIn");
const User = require("../models/User");
const auth = require("../middleware/auth");
const { generatePlan } = require("../services/planGenerator");
const { notifyPlanGenerated } = require("../services/notificationGenerator");

const router = express.Router();

router.post("/generate", auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    if (!user.onboardingComplete) {
      return res.status(400).json({ error: "Complete onboarding first" });
    }

    await FitnessPlan.updateMany(
      { userId: req.userId, status: "active" },
      { status: "completed" }
    );

    const planData = generatePlan(user);
    const plan = await FitnessPlan.create({
      userId: req.userId,
      ...planData,
    });

    notifyPlanGenerated(req.userId, plan.planName).catch(() => {});

    res.status(201).json(plan);
  } catch (err) {
    console.error("Plan generation error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/current", auth, async (req, res) => {
  try {
    const plan = await FitnessPlan.findOne({
      userId: req.userId,
      status: "active",
    });

    if (!plan) {
      return res.status(404).json({ error: "No active plan found" });
    }

    res.json(plan);
  } catch (err) {
    console.error("Get plan error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/checkin", auth, async (req, res) => {
  try {
    const { currentWeight, feeling } = req.body;

    if (!currentWeight) {
      return res.status(400).json({ error: "Current weight is required" });
    }

    const plan = await FitnessPlan.findOne({
      userId: req.userId,
      status: "active",
    });

    if (!plan) {
      return res.status(404).json({ error: "No active plan found" });
    }

    const daysSinceStart = Math.floor(
      (Date.now() - new Date(plan.startDate).getTime()) / (1000 * 60 * 60 * 24)
    );
    const weekNumber = Math.floor(daysSinceStart / 7) + 1;

    const checkIn = await WeeklyCheckIn.create({
      userId: req.userId,
      planId: plan._id,
      weekNumber,
      currentWeight,
      feeling: feeling || 3,
    });

    await User.findByIdAndUpdate(req.userId, { weight: currentWeight });

    res.status(201).json(checkIn);
  } catch (err) {
    console.error("Check-in error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
