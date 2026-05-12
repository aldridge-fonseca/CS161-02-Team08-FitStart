const express = require("express");
const AccountabilityPartner = require("../models/AccountabilityPartner");
const Nudge = require("../models/Nudge");
const User = require("../models/User");
const DailyLog = require("../models/DailyLog");
const auth = require("../middleware/auth");
const { notifyPartnerNudge } = require("../services/notificationGenerator");

const router = express.Router();

router.get("/mine", auth, async (req, res) => {
  try {
    const partnership = await AccountabilityPartner.findOne({
      $or: [{ user1: req.userId }, { user2: req.userId }],
    })
      .populate("user1", "name email")
      .populate("user2", "name email");

    if (!partnership) {
      return res.json({ partnership: null, partner: null });
    }

    const isUser1 = partnership.user1._id.toString() === req.userId;
    const partner = isUser1 ? partnership.user2 : partnership.user1;

    res.json({ partnership, partner });
  } catch (err) {
    console.error("Get partnership error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/join", auth, async (req, res) => {
  try {
    const existing = await AccountabilityPartner.findOne({
      $or: [{ user1: req.userId }, { user2: req.userId }],
    });

    if (existing) {
      return res.status(400).json({ error: "You already have a partner or are waiting for one" });
    }

    const pending = await AccountabilityPartner.findOne({
      status: "pending",
      user2: null,
      user1: { $ne: req.userId },
    });

    if (pending) {
      pending.user2 = req.userId;
      pending.status = "active";
      await pending.save();

      const populated = await AccountabilityPartner.findById(pending._id)
        .populate("user1", "name email")
        .populate("user2", "name email");

      const partner = populated.user1;
      return res.json({ partnership: populated, partner, matched: true });
    }

    const newPartnership = await AccountabilityPartner.create({
      user1: req.userId,
      status: "pending",
    });

    const populated = await AccountabilityPartner.findById(newPartnership._id)
      .populate("user1", "name email");

    res.json({ partnership: populated, partner: null, matched: false });
  } catch (err) {
    console.error("Join partnership error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/nudge", auth, async (req, res) => {
  try {
    const { reaction, message } = req.body;

    const partnership = await AccountabilityPartner.findOne({
      status: "active",
      $or: [{ user1: req.userId }, { user2: req.userId }],
    }).populate("user1", "name").populate("user2", "name");

    if (!partnership) {
      return res.status(400).json({ error: "No active partnership found" });
    }

    const isUser1 = partnership.user1._id.toString() === req.userId;
    const receiverId = isUser1 ? partnership.user2._id : partnership.user1._id;
    const senderName = isUser1 ? partnership.user1.name : partnership.user2.name;

    const nudge = await Nudge.create({
      partnershipId: partnership._id,
      senderId: req.userId,
      receiverId,
      reaction,
      message: message || "",
    });

    notifyPartnerNudge(receiverId, senderName).catch(() => {});

    res.json({ nudge });
  } catch (err) {
    console.error("Send nudge error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/nudges", auth, async (req, res) => {
  try {
    const nudges = await Nudge.find({ receiverId: req.userId })
      .sort({ createdAt: -1 })
      .limit(20)
      .populate("senderId", "name");

    res.json({ nudges });
  } catch (err) {
    console.error("Get nudges error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/nudges/sent", auth, async (req, res) => {
  try {
    const nudges = await Nudge.find({ senderId: req.userId })
      .sort({ createdAt: -1 })
      .limit(20)
      .populate("receiverId", "name");

    res.json({ nudges });
  } catch (err) {
    console.error("Get sent nudges error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

router.delete("/leave", auth, async (req, res) => {
  try {
    const partnership = await AccountabilityPartner.findOneAndDelete({
      $or: [{ user1: req.userId }, { user2: req.userId }],
    });

    if (!partnership) {
      return res.status(404).json({ error: "No partnership found" });
    }

    await Nudge.deleteMany({ partnershipId: partnership._id });

    res.json({ success: true });
  } catch (err) {
    console.error("Leave partnership error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/stats", auth, async (req, res) => {
  try {
    const partnership = await AccountabilityPartner.findOne({
      status: "active",
      $or: [{ user1: req.userId }, { user2: req.userId }],
    });

    if (!partnership) {
      return res.json({ hasPartner: false });
    }

    const partnerId = partnership.user1.toString() === req.userId
      ? partnership.user2
      : partnership.user1;

    const partnerUser = await User.findById(partnerId).select("name");

    const today = new Date().toISOString().split("T")[0];
    const weekActivity = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const log = await DailyLog.findOne({ userId: partnerId, date: dateStr });
      weekActivity.push(!!log);
    }

    let streak = 0;
    for (let i = 0; i < 60; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const log = await DailyLog.findOne({ userId: partnerId, date: dateStr });
      if (log) streak++;
      else if (i > 0) break;
    }

    const sent = await Nudge.countDocuments({ senderId: req.userId, receiverId: partnerId });
    const received = await Nudge.countDocuments({ senderId: partnerId, receiverId: req.userId });

    let myStreak = 0;
    for (let i = 0; i < 60; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const log = await DailyLog.findOne({ userId: req.userId, date: dateStr });
      if (log) myStreak++;
      else if (i > 0) break;
    }

    const nudgeTimeline = [];
    const twoWeeksAgo = new Date();
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
    const nudges = await Nudge.find({
      partnershipId: partnership._id,
      createdAt: { $gte: twoWeeksAgo },
    }).sort({ createdAt: 1 });

    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const dayNudges = nudges.filter((n) => {
        const nDate = new Date(n.createdAt).toISOString().split("T")[0];
        return nDate === dateStr;
      });
      nudgeTimeline.push({
        date: d.toLocaleDateString("en-US", { weekday: "short", month: "numeric", day: "numeric" }),
        sent: dayNudges.filter((n) => n.senderId.toString() === req.userId).length,
        received: dayNudges.filter((n) => n.senderId.toString() === partnerId.toString()).length,
      });
    }

    res.json({
      hasPartner: true,
      partner: {
        name: partnerUser?.name || "Partner",
        streak,
        weekActivity,
        daysLogged: weekActivity.filter(Boolean).length,
      },
      nudgeStats: { sent, received },
      partnershipCreatedAt: partnership.createdAt,
      myStreak,
      nudgeTimeline,
    });
  } catch (err) {
    console.error("Partner stats error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
