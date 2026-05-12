const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", require("./routes/auth"));
app.use("/api/users", require("./routes/users"));
app.use("/api/plan", require("./routes/plan"));
app.use("/api/log", require("./routes/log"));
app.use("/api/stats", require("./routes/stats"));
app.use("/api/exercises", require("./routes/exercises"));
app.use("/api/notifications", require("./routes/notifications"));
app.use("/api/partners", require("./routes/partners"));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 3000;

connectDB().then(() => {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
});
