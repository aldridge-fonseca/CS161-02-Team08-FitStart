const Notification = require("../models/Notification");
const DailyLog = require("../models/DailyLog");
const WeeklyCheckIn = require("../models/WeeklyCheckIn");
const FitnessPlan = require("../models/FitnessPlan");

function todayStr() {
  return new Date().toISOString().split("T")[0];
}

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

async function alreadySentToday(userId, type) {
  const existing = await Notification.findOne({
    userId,
    type,
    createdAt: { $gte: startOfToday() },
  });
  return !!existing;
}

async function calculateStreak(userId) {
  let streak = 0;
  const today = new Date();

  for (let i = 0; i < 60; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];

    const log = await DailyLog.findOne({ userId, date: dateStr });
    if (log) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

async function generateNotifications(userId) {
  const created = [];
  const today = todayStr();
  const now = new Date();
  const currentHour = now.getHours();

  const todayLog = await DailyLog.findOne({ userId, date: today });

  if (!todayLog || todayLog.caloriesConsumed === 0) {
    if (!(await alreadySentToday(userId, "reminder_calories"))) {
      const notif = await Notification.create({
        userId,
        type: "reminder_calories",
        title: "Log your meals!",
        message:
          "You haven't logged any calories today. Staying consistent with tracking is key to reaching your goals!",
      });
      created.push(notif);
    }
  }

  const hasCompletedExercises =
    todayLog?.exercisesCompleted?.some((e) => e.completed) || false;

  if (!hasCompletedExercises) {
    if (!(await alreadySentToday(userId, "reminder_exercise"))) {
      const notif = await Notification.create({
        userId,
        type: "reminder_exercise",
        title: "Time to move!",
        message:
          "You haven't completed any exercises today. Even a short walk counts — get moving!",
      });
      created.push(notif);
    }
  }

  const streak = await calculateStreak(userId);
  const milestones = [3, 7, 14, 21, 30, 60];

  if (milestones.includes(streak)) {
    if (!(await alreadySentToday(userId, "streak_milestone"))) {
      const notif = await Notification.create({
        userId,
        type: "streak_milestone",
        title: `${streak}-day streak!`,
        message: `You've been consistent for ${streak} days straight. Keep up the amazing work!`,
        metadata: { streakCount: streak },
      });
      created.push(notif);
    }
  }

  const activePlan = await FitnessPlan.findOne({ userId, status: "active" });

  if (activePlan) {
    const lastCheckIn = await WeeklyCheckIn.findOne({ userId })
      .sort({ createdAt: -1 })
      .lean();

    const daysSinceCheckIn = lastCheckIn
      ? Math.floor(
          (Date.now() - new Date(lastCheckIn.createdAt).getTime()) /
            (1000 * 60 * 60 * 24)
        )
      : 999;

    if (daysSinceCheckIn >= 7) {
      if (!(await alreadySentToday(userId, "weekly_checkin"))) {
        const notif = await Notification.create({
          userId,
          type: "weekly_checkin",
          title: "Weekly check-in time",
          message:
            "It's been a week — log your current weight and how you're feeling to stay on track.",
        });
        created.push(notif);
      }
    }
  }

  return created;
}

async function notifyPlanGenerated(userId, planName) {
  return Notification.create({
    userId,
    type: "plan_generated",
    title: "Your plan is ready!",
    message: `Your personalized "${planName}" has been created. Check your dashboard to get started!`,
    metadata: { planName },
  });
}

async function notifyPartnerNudge(userId, partnerName) {
  return Notification.create({
    userId,
    type: "partner_nudge",
    title: `Nudge from ${partnerName}`,
    message: `${partnerName} is checking in on you. Don't skip today!`,
    metadata: { partnerName },
  });
}

module.exports = {
  generateNotifications,
  notifyPlanGenerated,
  notifyPartnerNudge,
};
