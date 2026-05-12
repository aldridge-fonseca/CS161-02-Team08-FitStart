const express = require("express");
const auth = require("../middleware/auth");
const { getExerciseLibrary } = require("../services/planGenerator");

const router = express.Router();

router.get("/", auth, async (req, res) => {
  try {
    const exercises = getExerciseLibrary();
    res.json(exercises);
  } catch (err) {
    console.error("Exercises error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
