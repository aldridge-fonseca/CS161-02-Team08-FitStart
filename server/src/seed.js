const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const connectDB = require("./config/db");
const User = require("./models/User");
const FitnessPlan = require("./models/FitnessPlan");
const DailyLog = require("./models/DailyLog");
const WeeklyCheckIn = require("./models/WeeklyCheckIn");
const { generatePlan } = require("./services/planGenerator");
const Notification = require("./models/Notification");
const AccountabilityPartner = require("./models/AccountabilityPartner");
const Nudge = require("./models/Nudge");

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split("T")[0];
}

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

const DEMO_USERS = [
  {
    email: "demo1@gmail.com",
    password: "123456",
    name: "Demo User 1",
    height: 70,
    weight: 220,
    goalWeight: 208,
    activityLevel: "moderate",
    fitnessGoal: "lose_weight",
    daysOfData: 28,
    weightTrend: [220, 217, 214, 211, 208],
    calorieTarget: 2100,
    weeklyRates: [0.85, 0.92, 0.78, 0.95],
  },
  {
    email: "demo2@gmail.com",
    password: "123456",
    name: "Demo User 2",
    height: 68,
    weight: 155,
    goalWeight: 158,
    activityLevel: "active",
    fitnessGoal: "build_muscle",
    daysOfData: 28,
    weightTrend: [155, 155.5, 156.5, 157, 158],
    calorieTarget: 2800,
    weeklyRates: [0.90, 0.88, 0.95, 0.82],
  },
  {
    email: "demo3@gmail.com",
    password: "123456",
    name: "Demo User 3",
    height: 66,
    weight: 175,
    goalWeight: 168,
    activityLevel: "light",
    fitnessGoal: "general_fitness",
    daysOfData: 28,
    weightTrend: [175, 173.5, 172, 170.5, 169],
    calorieTarget: 2000,
    weeklyRates: [0.70, 0.80, 0.65, 0.88],
  },
];

async function seed() {
  await connectDB();
  console.log("Connected to MongoDB. Seeding...\n");

  await User.deleteMany({});
  await FitnessPlan.deleteMany({});
  await DailyLog.deleteMany({});
  await WeeklyCheckIn.deleteMany({});
  await Notification.deleteMany({});
  await AccountabilityPartner.deleteMany({});
  await Nudge.deleteMany({});
  console.log("Cleared existing data.");

  for (const demo of DEMO_USERS) {
    console.log(`\nCreating user: ${demo.name} (${demo.email})`);

    const passwordHash = await bcrypt.hash(demo.password, 10);
    const user = await User.create({
      email: demo.email,
      passwordHash,
      name: demo.name,
      height: demo.height,
      weight: demo.weight,
      goalWeight: demo.goalWeight,
      activityLevel: demo.activityLevel,
      fitnessGoal: demo.fitnessGoal,
      onboardingComplete: true,
    });

    const planData = generatePlan(user);
    const plan = await FitnessPlan.create({
      userId: user._id,
      ...planData,
      status: "active",
      startDate: new Date(daysAgo(demo.daysOfData)),
    });
    console.log(`  Plan: ${plan.planName} (${plan.dailyCalorieTarget} kcal/day)`);

    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    let logsCreated = 0;

    const streakDays = demo.email === "demo1@gmail.com" ? 14 : demo.email === "demo2@gmail.com" ? 10 : 7;

    for (let i = demo.daysOfData; i >= 0; i--) {
      const dateStr = daysAgo(i);
      const dateObj = new Date(dateStr);
      const dayName = dayNames[dateObj.getDay()];

      const weekIdx = Math.min(Math.floor((demo.daysOfData - i) / 7), demo.weeklyRates.length - 1);
      const completionRate = demo.weeklyRates[weekIdx];

      const planWeek = plan.weeks[weekIdx % plan.weeks.length];
      const dayData = planWeek?.days.find((d) => d.day === dayName);
      const exercises = dayData?.exercises || [];

      const inStreakZone = i < streakDays;
      const shouldLog = inStreakZone || Math.random() < 0.85;

      if (shouldLog) {
        const exercisesCompleted = exercises
          .filter((ex) => ex.name !== "Rest Day")
          .map((ex) => ({
            name: ex.name,
            completed: Math.random() < completionRate,
          }));

        const spread = inStreakZone ? rand(-150, 150) : rand(-300, 350);
        const calories = Math.max(1200, plan.dailyCalorieTarget + spread);

        await DailyLog.create({
          userId: user._id,
          date: dateStr,
          caloriesConsumed: calories,
          exercisesCompleted,
        });
        logsCreated++;
      }
    }
    console.log(`  Daily logs: ${logsCreated}`);

    for (let w = 0; w < demo.weightTrend.length; w++) {
      const dayOffset = demo.daysOfData - (w * 7);
      if (dayOffset < 0) break;
      const checkInDate = new Date(daysAgo(dayOffset));
      await WeeklyCheckIn.create({
        userId: user._id,
        planId: plan._id,
        weekNumber: w + 1,
        currentWeight: demo.weightTrend[w],
        feeling: rand(3, 5),
        createdAt: checkInDate,
      });
    }
    console.log(`  Weekly check-ins: ${demo.weightTrend.length}`);

    const sampleNotifications = [
      {
        userId: user._id,
        type: "plan_generated",
        title: "Your plan is ready!",
        message: `Your personalized "${plan.planName}" has been created. Check your dashboard to get started!`,
        read: true,
        metadata: { planName: plan.planName },
        createdAt: new Date(daysAgo(demo.daysOfData)),
      },
      {
        userId: user._id,
        type: "streak_milestone",
        title: "7-day streak!",
        message: "You've been consistent for 7 days straight. Keep up the amazing work!",
        read: true,
        metadata: { streakCount: 7 },
        createdAt: new Date(daysAgo(Math.max(demo.daysOfData - 7, 1))),
      },
      {
        userId: user._id,
        type: "weekly_checkin",
        title: "Weekly check-in time",
        message: "It's been a week — log your current weight and how you're feeling to stay on track.",
        read: false,
        createdAt: new Date(daysAgo(1)),
      },
      {
        userId: user._id,
        type: "reminder_calories",
        title: "Log your meals!",
        message: "You haven't logged any calories today. Staying consistent with tracking is key to reaching your goals!",
        read: false,
        createdAt: new Date(daysAgo(0)),
      },
      {
        userId: user._id,
        type: "reminder_exercise",
        title: "Time to move!",
        message: "You haven't completed any exercises today. Even a short walk counts — get moving!",
        read: false,
        createdAt: new Date(daysAgo(0)),
      },
    ];

    if (demo.daysOfData >= 14) {
      sampleNotifications.push({
        userId: user._id,
        type: "streak_milestone",
        title: "14-day streak!",
        message: "Two weeks of consistency! You're building a real habit. Keep it going!",
        read: false,
        metadata: { streakCount: 14 },
        createdAt: new Date(daysAgo(Math.max(demo.daysOfData - 14, 0))),
      });
    }

    await Notification.insertMany(sampleNotifications);
    console.log(`  Notifications: ${sampleNotifications.length}`);

    console.log(`  Login: ${demo.email} / ${demo.password}`);
  }

  const allUsers = await User.find({}).lean();
  const demo1 = allUsers.find((u) => u.email === "demo1@gmail.com");
  const demo2 = allUsers.find((u) => u.email === "demo2@gmail.com");
  const demo3 = allUsers.find((u) => u.email === "demo3@gmail.com");

  const partnership = await AccountabilityPartner.create({
    user1: demo1._id,
    user2: demo2._id,
    status: "active",
    createdAt: new Date(daysAgo(14)),
  });
  console.log("\nPartnership: Demo User 1 <-> Demo User 2 (active)");

  await AccountabilityPartner.create({
    user1: demo3._id,
    user2: null,
    status: "pending",
    createdAt: new Date(daysAgo(2)),
  });
  console.log("Partnership: Demo User 3 (pending — waiting for partner)");

  const nudgeData = [
    { senderId: demo2._id, receiverId: demo1._id, reaction: "great_job", message: "Saw your streak — amazing!", daysAgo: 5 },
    { senderId: demo2._id, receiverId: demo1._id, reaction: "on_fire", message: "", daysAgo: 4 },
    { senderId: demo2._id, receiverId: demo1._id, reaction: "keep_going", message: "Almost at 30 days!", daysAgo: 2 },
    { senderId: demo2._id, receiverId: demo1._id, reaction: "you_got_this", message: "", daysAgo: 1 },
    { senderId: demo2._id, receiverId: demo1._id, reaction: "did_you_workout", message: "Haven't seen you log today...", daysAgo: 3 },
    { senderId: demo2._id, receiverId: demo1._id, reaction: "no_excuses", message: "", daysAgo: 0 },
    { senderId: demo1._id, receiverId: demo2._id, reaction: "lets_crush_it", message: "Leg day today let's go", daysAgo: 6 },
    { senderId: demo1._id, receiverId: demo2._id, reaction: "push_harder", message: "You slacked yesterday!", daysAgo: 4 },
    { senderId: demo1._id, receiverId: demo2._id, reaction: "step_it_up", message: "", daysAgo: 3 },
    { senderId: demo1._id, receiverId: demo2._id, reaction: "dont_slack", message: "Where are your logs??", daysAgo: 1 },
    { senderId: demo1._id, receiverId: demo2._id, reaction: "great_job", message: "Hit a new PR?!", daysAgo: 0 },
  ];

  for (const n of nudgeData) {
    await Nudge.create({
      partnershipId: partnership._id,
      senderId: n.senderId,
      receiverId: n.receiverId,
      reaction: n.reaction,
      message: n.message,
      createdAt: new Date(daysAgo(n.daysAgo)),
    });
  }
  console.log(`Nudges seeded: ${nudgeData.length} (all reaction types covered)`);

  const partnerNotifs = [
    { userId: demo1._id, title: "Nudge from Demo User 2", message: "Demo User 2 is checking in on you. Don't skip today!", read: false, createdAt: new Date(daysAgo(0)) },
    { userId: demo1._id, title: "Nudge from Demo User 2", message: "Demo User 2 is checking in on you. Don't skip today!", read: true, createdAt: new Date(daysAgo(1)) },
    { userId: demo2._id, title: "Nudge from Demo User 1", message: "Demo User 1 is checking in on you. Don't skip today!", read: false, createdAt: new Date(daysAgo(0)) },
  ];
  for (const pn of partnerNotifs) {
    await Notification.create({ ...pn, type: "partner_nudge", metadata: { partnerName: pn.title.split("from ")[1] } });
  }
  console.log(`Partner notifications: ${partnerNotifs.length}`);

  console.log("\n✅ Seed complete! Demo accounts:");
  console.log("  1. demo1@gmail.com  / 123456  (Weight Loss — 28 days, paired with Demo User 2)");
  console.log("  2. demo2@gmail.com  / 123456  (Muscle Building — 21 days, paired with Demo User 1)");
  console.log("  3. demo3@gmail.com  / 123456  (General Fitness — 14 days, waiting for partner)");
  console.log("\nPartnership flows to test:");
  console.log("  • Demo 1/2: active pair with sent+received nudges (all 10 reaction types)");
  console.log("  • Demo 3: pending state — register a new user and click 'Find My Partner' to match with Demo 3");

  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
