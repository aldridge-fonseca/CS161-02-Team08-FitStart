const express = require("express");
const DailyLog = require("../models/DailyLog");
const auth = require("../middleware/auth");

const router = express.Router();

router.post("/", auth, async (req, res) => {
  try {
    const { date, caloriesConsumed, exercisesCompleted, notes } = req.body;

    if (!date) {
      return res.status(400).json({ error: "Date is required (YYYY-MM-DD)" });
    }

    const log = await DailyLog.findOneAndUpdate(
      { userId: req.userId, date },
      {
        userId: req.userId,
        date,
        ...(caloriesConsumed !== undefined && { caloriesConsumed }),
        ...(exercisesCompleted !== undefined && { exercisesCompleted }),
        ...(notes !== undefined && { notes }),
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.json(log);
  } catch (err) {
    console.error("Log error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/:date", auth, async (req, res) => {
  try {
    const log = await DailyLog.findOne({
      userId: req.userId,
      date: req.params.date,
    });

    res.json(log || { date: req.params.date, caloriesConsumed: 0, exercisesCompleted: [], notes: "" });
  } catch (err) {
    console.error("Get log error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
