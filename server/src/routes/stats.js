const express = require("express");
const DailyLog = require("../models/DailyLog");
const WeeklyCheckIn = require("../models/WeeklyCheckIn");
const FitnessPlan = require("../models/FitnessPlan");
const User = require("../models/User");
const auth = require("../middleware/auth");

const router = express.Router();

router.get("/overview", auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-passwordHash");
    const plan = await FitnessPlan.findOne({ userId: req.userId, status: "active" });

    const logs = await DailyLog.find({ userId: req.userId })
      .sort({ date: -1 })
      .limit(60);

    let streak = 0;
    const today = new Date().toISOString().split("T")[0];
    const sortedDates = logs.map((l) => l.date).sort().reverse();

    for (let i = 0; i < sortedDates.length; i++) {
      const expected = new Date();
      expected.setDate(expected.getDate() - i);
      const expectedStr = expected.toISOString().split("T")[0];
      if (sortedDates[i] === expectedStr) {
        streak++;
      } else {
        break;
      }
    }

    const startWeight = user.weight || 0;
    const goalWeight = user.goalWeight || startWeight;
    const latestCheckIn = await WeeklyCheckIn.findOne({ userId: req.userId })
      .sort({ createdAt: -1 });
    const currentWeight = latestCheckIn ? latestCheckIn.currentWeight : startWeight;

    const totalToLose = startWeight - goalWeight;
    const lost = startWeight - currentWeight;
    const progressPercent = totalToLose > 0 ? Math.round((lost / totalToLose) * 100) : 0;

    let calorieAdherencePercent = 0;
    if (plan?.dailyCalorieTarget) {
      const allLogs = await DailyLog.find({ userId: req.userId }).sort({ date: -1 }).limit(30);
      const target = plan.dailyCalorieTarget;
      const withinRange = allLogs.filter((l) => Math.abs(l.caloriesConsumed - target) <= 200).length;
      calorieAdherencePercent = allLogs.length > 0 ? Math.round((withinRange / allLogs.length) * 100) : 0;
    }

    res.json({
      streak,
      currentWeight,
      goalWeight,
      progressPercent: Math.max(0, Math.min(100, progressPercent)),
      calorieAdherencePercent,
      activePlan: plan ? { id: plan._id, name: plan.planName, dailyCalorieTarget: plan.dailyCalorieTarget } : null,
    });
  } catch (err) {
    console.error("Stats overview error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/weight", auth, async (req, res) => {
  try {
    const checkIns = await WeeklyCheckIn.find({ userId: req.userId })
      .sort({ createdAt: 1 });

    const data = checkIns.map((c) => ({
      date: c.createdAt.toISOString().split("T")[0],
      weight: c.currentWeight,
    }));

    res.json(data);
  } catch (err) {
    console.error("Weight stats error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/calories", auth, async (req, res) => {
  try {
    const logs = await DailyLog.find({ userId: req.userId })
      .sort({ date: -1 })
      .limit(30);

    const data = logs
      .map((l) => ({
        date: l.date,
        calories: l.caloriesConsumed,
      }))
      .reverse();

    res.json(data);
  } catch (err) {
    console.error("Calories stats error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/streaks", auth, async (req, res) => {
  try {
    const logs = await DailyLog.find({ userId: req.userId })
      .sort({ date: -1 })
      .limit(90);

    const data = logs.map((l) => ({
      date: l.date,
      completed: l.exercisesCompleted.some((e) => e.completed),
    }));

    res.json(data);
  } catch (err) {
    console.error("Streaks stats error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/muscles", auth, async (req, res) => {
  try {
    const plan = await FitnessPlan.findOne({ userId: req.userId, status: "active" });
    if (!plan) return res.json([]);

    const counts = {};
    for (const week of plan.weeks) {
      for (const day of week.days) {
        for (const ex of day.exercises) {
          for (const mg of ex.muscleGroups || []) {
            counts[mg] = (counts[mg] || 0) + 1;
          }
        }
      }
    }

    const data = Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    res.json(data);
  } catch (err) {
    console.error("Muscle stats error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/weekly-summary", auth, async (req, res) => {
  try {
    const logs = await DailyLog.find({ userId: req.userId }).sort({ date: 1 });
    if (!logs.length) return res.json([]);

    const weeks = {};
    for (const log of logs) {
      const d = new Date(log.date);
      const day = d.getDay();
      const diff = d.getDate() - day + (day === 0 ? -6 : 1);
      const monday = new Date(d);
      monday.setDate(diff);
      const weekKey = monday.toISOString().split("T")[0];

      if (!weeks[weekKey]) weeks[weekKey] = { calories: [], completed: 0, total: 0 };
      weeks[weekKey].calories.push(log.caloriesConsumed || 0);
      for (const ex of log.exercisesCompleted) {
        weeks[weekKey].total++;
        if (ex.completed) weeks[weekKey].completed++;
      }
    }

    const data = Object.entries(weeks).map(([week, v]) => ({
      week,
      avgCalories: Math.round(v.calories.reduce((a, b) => a + b, 0) / v.calories.length),
      completionRate: v.total > 0 ? Math.round((v.completed / v.total) * 100) : 0,
      daysLogged: v.calories.length,
    }));

    res.json(data);
  } catch (err) {
    console.error("Weekly summary error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/exercise-volume", auth, async (req, res) => {
  try {
    const plan = await FitnessPlan.findOne({ userId: req.userId, status: "active" });
    if (!plan) return res.json([]);

    const exerciseMap = {};
    for (const week of plan.weeks) {
      for (const day of week.days) {
        for (const ex of day.exercises) {
          if (ex.name !== "Rest Day") {
            exerciseMap[ex.name] = { sets: ex.sets || 0, reps: ex.reps || 0 };
          }
        }
      }
    }

    const logs = await DailyLog.find({ userId: req.userId }).sort({ date: 1 }).limit(30);
    const data = logs.map((log) => {
      let totalSets = 0;
      let totalReps = 0;
      for (const ex of log.exercisesCompleted) {
        if (ex.completed && exerciseMap[ex.name]) {
          totalSets += exerciseMap[ex.name].sets;
          totalReps += exerciseMap[ex.name].reps;
        }
      }
      return { date: log.date.slice(5), totalSets, totalReps };
    });
    res.json(data);
  } catch (err) {
    console.error("Exercise volume stats error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/bmi", auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("height");
    const checkIns = await WeeklyCheckIn.find({ userId: req.userId }).sort({ createdAt: 1 });
    if (!user?.height || !checkIns.length) return res.json([]);

    const data = checkIns.map((c) => ({
      date: c.createdAt.toISOString().split("T")[0],
      weight: c.currentWeight,
      bmi: Math.round((703 * c.currentWeight / (user.height * user.height)) * 10) / 10,
    }));
    res.json(data);
  } catch (err) {
    console.error("BMI stats error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
