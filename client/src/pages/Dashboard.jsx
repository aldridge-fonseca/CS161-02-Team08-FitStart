import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import MuscleModelSlot from "../components/MuscleModelSlot";
import AccountabilityPartnerCard from "../components/AccountabilityPartnerCard";
import { getExerciseDetails } from "../data/exerciseDetails";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";


function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [plan, setPlan] = useState(null);
  const [todayLog, setTodayLog] = useState(null);
  const [overview, setOverview] = useState(null);
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [calorieInput, setCalorieInput] = useState("");
  const [calorieHistory, setCalorieHistory] = useState([]);
  const [muscleData, setMuscleData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [selectedPlanDayIndex, setSelectedPlanDayIndex] = useState(0);

  const [hoveredExercise, setHoveredExercise] = useState(null);
  const [hoverPosition, setHoverPosition] = useState({ x: 0, y: 0 });

  const today = new Date().toISOString().split("T")[0];
  const todayName = new Date().toLocaleDateString("en-US", { weekday: "long" });
  const location = useLocation();
  const isNewUser = location.state?.isNewUser;
  
  const hoveredExerciseDetails = hoveredExercise
    ? getExerciseDetails(hoveredExercise.name)
    : null;


  useEffect(() => {
    if (user && !user.onboardingComplete) {
      navigate("/onboarding");
      return;
    }
    fetchAll();
  }, [user]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        fetchAll();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  const fetchAll = async () => {
    setRefreshing(true);
    try {
      const [planRes, logRes, overviewRes, calRes, muscleRes] = await Promise.all([
        api.get("/plan/current").catch(() => null),
        api.get(`/log/${today}`).catch(() => null),
        api.get("/stats/overview").catch(() => null),
        api.get("/stats/calories").catch(() => null),
        api.get("/stats/muscles").catch(() => null),
      ]);
      if (planRes) setPlan(planRes.data);
      if (logRes) setTodayLog(logRes.data);
      if (overviewRes) setOverview(overviewRes.data);
      if (calRes) setCalorieHistory(calRes.data?.slice(-7) || []);
      if (muscleRes) setMuscleData(muscleRes.data?.slice(0, 8) || []);
    } catch (err) {
      console.error("Dashboard fetch error:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };


  const flattenedPlanDays =
  plan?.weeks?.flatMap((week, weekIndex) =>
    week.days.map((day, dayIndex) => ({
      ...day,
      weekIndex,
      dayIndex,
    }))
  ) || [];



  const getTodayPlanIndex = () => {
    if (!plan?.startDate || !flattenedPlanDays.length) return 0;

    const start = new Date(plan.startDate);
    const now = new Date();

    const diffMs = now - start;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 0;
    if (diffDays >= flattenedPlanDays.length) return flattenedPlanDays.length - 1;

    return diffDays;
  };
  useEffect(() => {
  if (flattenedPlanDays.length > 0) {
    setSelectedPlanDayIndex(getTodayPlanIndex());
  }
}, [plan]);


const selectedPlanDay = flattenedPlanDays[selectedPlanDayIndex] || null;
const displayedExercises = selectedPlanDay?.exercises || [];


const goToPreviousDay = () => {
  setSelectedPlanDayIndex((prev) => Math.max(prev - 1, 0));
};

const goToNextDay = () => {
  setSelectedPlanDayIndex((prev) =>
    Math.min(prev + 1, flattenedPlanDays.length - 1)
  );
};

const completedCount = displayedExercises.filter((ex) =>
  todayLog?.exercisesCompleted?.find((e) => e.name === ex.name)?.completed
).length;

const exerciseProgress =
  displayedExercises.length > 0
    ? Math.round((completedCount / displayedExercises.length) * 100)
    : 0;

  const handleToggleExercise = async (exerciseName) => {
    const currentCompleted = todayLog?.exercisesCompleted || [];
    const exists = currentCompleted.find((e) => e.name === exerciseName);
    let updated;
    if (exists) {
      updated = currentCompleted.map((e) =>
        e.name === exerciseName ? { ...e, completed: !e.completed } : e
      );
    } else {
      updated = [...currentCompleted, { name: exerciseName, completed: true }];
    }
    try {
      const res = await api.post("/log", { date: today, exercisesCompleted: updated });
      setTodayLog(res.data);
    } catch (err) {
      console.error("Toggle error:", err);
    }
  };

  const handleLogCalories = async () => {
    if (!calorieInput) return;
    try {
      const current = todayLog?.caloriesConsumed || 0;
      const res = await api.post("/log", { date: today, caloriesConsumed: current + Number(calorieInput) });
      setTodayLog(res.data);
      setCalorieInput("");
    } catch (err) {
      console.error("Calorie log error:", err);
    }
  };

  const isExerciseCompleted = (name) => {
    return todayLog?.exercisesCompleted?.find((e) => e.name === name)?.completed || false;
  };

  const caloriePercent = plan ? Math.min(100, ((todayLog?.caloriesConsumed || 0) / plan.dailyCalorieTarget) * 100) : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-200 border-t-primary-500"></div>
      </div>
    );
  }


  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {isNewUser ? "Welcome" : "Welcome back"},{" "}
            <span className="text-primary-500">{user?.name?.split(" ")[0]}</span>
          </h1>
          <p className="text-gray-500 mt-1 flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            {todayName}, {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
          </p>
        </div>
        {plan && (
          <div className="hidden sm:flex items-center gap-2 bg-primary-50 border border-primary-100 rounded-full px-4 py-2">
            <div className="w-2 h-2 rounded-full bg-gold-500 animate-pulse"></div>
            <span className="text-sm font-medium text-primary-700">
        {plan.planName} &bull; Week {(selectedPlanDay?.weekIndex ?? 0) + 1}
      </span></div>
        )}
        <button
          onClick={() => fetchAll()}
          disabled={refreshing}
          className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-all shadow-sm ml-2"
          title="Refresh"
        >
          <svg className={`w-4 h-4 text-gray-500 ${refreshing ? "animate-spin" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>

      {overview && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="card p-5 border-l-4 border-l-gold-500">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gold-50 flex items-center justify-center">
                <svg className="w-5 h-5 text-gold-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" /><path strokeLinecap="round" strokeLinejoin="round" d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z" /></svg>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Streak</p>
                <p className="text-2xl font-bold text-gray-900">{overview.streak}<span className="text-sm font-medium text-gray-400 ml-1">days</span></p>
              </div>
            </div>
          </div>
          <div className="card p-5 border-l-4 border-l-primary-500">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center">
                <svg className="w-5 h-5 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" /></svg>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Weight</p>
                <p className="text-2xl font-bold text-gray-900">{overview.currentWeight}<span className="text-sm font-medium text-gray-400 ml-1">lbs</span></p>
              </div>
            </div>
          </div>
          <div className="card p-5 border-l-4 border-l-primary-300">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                <svg className="w-5 h-5 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Goal</p>
                <p className="text-2xl font-bold text-gray-900">{overview.goalWeight}<span className="text-sm font-medium text-gray-400 ml-1">lbs</span></p>
              </div>
            </div>
          </div>
          <div className="card p-5 border-l-4 border-l-green-500">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
                <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Progress</p>
                <p className="text-2xl font-bold text-green-600">{overview.progressPercent}<span className="text-sm font-medium text-gray-400 ml-1">%</span></p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Workout Plan</h2>
              <p className="text-sm text-gray-500 mt-0.5">
                {selectedPlanDay
                  ? `${selectedPlanDay.day} • Week ${selectedPlanDay.weekIndex + 1}`
                  : "No workout selected"}
              </p>
              <p className="text-sm text-gray-500">
                {completedCount} of {displayedExercises.length} exercises completed
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={goToPreviousDay}
                disabled={selectedPlanDayIndex === 0}
                className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center disabled:opacity-40"
              >
                ←
              </button>

              <button
                onClick={goToNextDay}
                disabled={selectedPlanDayIndex === flattenedPlanDays.length - 1}
                className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center disabled:opacity-40"
              >
                →
              </button>

              {displayedExercises.length > 0 && (
                <div className="w-12 h-12 relative">
                  <svg className="w-12 h-12 -rotate-90" viewBox="0 0 36 36">
                    <path
                      d="M18 2.0845a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="#e5e7eb"
                      strokeWidth="3"
                    />
                    <path
                      d="M18 2.0845a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="#0055A2"
                      strokeWidth="3"
                      strokeDasharray={`${exerciseProgress}, 100`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-primary-600">
                    {exerciseProgress}%
                  </span>
                </div>
              )}
            </div>
          </div>
          
          {!plan ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gold-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gold-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              </div>
              <p className="text-gray-700 font-semibold">Scheduled Rest Day</p>
              <p className="text-gray-400 text-sm mt-1">
                Browse the arrows to preview other days in your plan.
              </p>
            </div>
          ) : displayedExercises.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gold-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gold-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
              </div>
              <p className="text-gray-700 font-semibold">Rest Day</p>
              <p className="text-gray-400 text-sm mt-1">Take it easy — you've earned it, Spartan!</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {displayedExercises.map((ex, i) => (
                <div
                  key={i}
                  onClick={() => setSelectedExercise(ex)}
                  onMouseEnter={(e) => {
                    setHoveredExercise(ex);
                    setHoverPosition({
                      x: e.clientX,
                      y: e.clientY,
                    });
                  }}
                  onMouseLeave={() => setHoveredExercise(null)}
                  className={`relative flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 group ${
                    selectedExercise?.name === ex.name
                      ? "border-primary-400 bg-primary-50 shadow-sm"
                      : isExerciseCompleted(ex.name)
                      ? "border-green-100 bg-green-50/50"
                      : "border-gray-100 hover:border-primary-200 hover:bg-gray-50"
                  }`}
                >
                  <button
                    onClick={(e) => { e.stopPropagation(); handleToggleExercise(ex.name); }}
                    className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center transition-all duration-200 flex-shrink-0 ${
                      isExerciseCompleted(ex.name)
                        ? "bg-green-500 border-green-500 text-white shadow-sm"
                        : "border-gray-300 group-hover:border-primary-400"
                    }`}
                  >
                    {isExerciseCompleted(ex.name) && (
                      <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`font-semibold ${isExerciseCompleted(ex.name) ? "line-through text-gray-400" : "text-gray-900"}`}>
                      {ex.name}
                    </p>
                    <p className="text-sm text-gray-500">
                      {ex.sets && ex.reps && `${ex.sets} sets x ${ex.reps} reps`}
                      {ex.sets && !ex.reps && ex.duration && `${ex.sets} sets x ${ex.duration}`}
                      {!ex.sets && ex.duration && ex.duration}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ex.muscleGroups?.map((mg) => (
                      <span key={mg} className="text-xs bg-primary-100 text-primary-700 px-2.5 py-0.5 rounded-full font-medium">
                        {mg}
                      </span>
                    ))}
                  </div>
                  {hoveredExercise?.name === ex.name && hoveredExerciseDetails && (
                    <div
                      className="fixed z-50 w-[420px] rounded-2xl border border-gray-100 bg-white p-4 shadow-xl"
                      style={{
                        left: hoverPosition.x + 12,
                        top: hoverPosition.y + 12,
                      }}
                    >
                      <p className="text-sm font-bold text-gray-900 mb-2">
                        How to perform {ex.name}
                      </p>

                      <ol className="list-decimal list-inside space-y-1 text-sm text-gray-600">
                        {hoveredExerciseDetails.instructions.map((step, index) => (
                          <li key={index}>{step}</li>
                        ))}
                      </ol>

                      <div className="mt-3 rounded-xl bg-primary-50 border border-primary-100 p-3">
                        <p className="text-xs font-semibold text-primary-800">Beginner tip</p>
                        <p className="text-sm text-primary-700 mt-1">
                          {hoveredExerciseDetails.tip}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>



        <div className="space-y-6">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">Calories</h2>
              <div className="w-8 h-8 rounded-lg bg-gold-50 flex items-center justify-center">
                <svg className="w-4 h-4 text-gold-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" /></svg>
              </div>
            </div>

            <div className="text-center mb-5">
              <div className="relative w-28 h-28 mx-auto mb-3">
                <svg className="w-28 h-28 -rotate-90" viewBox="0 0 36 36">
                  <path d="M18 2.0845a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#f3f4f6" strokeWidth="3" />
                  <path d="M18 2.0845a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke={caloriePercent > 100 ? "#ef4444" : "#E5A823"} strokeWidth="3" strokeDasharray={`${Math.min(caloriePercent, 100)}, 100`} strokeLinecap="round" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold text-gray-900">{todayLog?.caloriesConsumed || 0}</span>
                  <span className="text-xs text-gray-400">kcal</span>
                </div>
              </div>
              <p className="text-sm text-gray-500">
                Target: <span className="font-semibold text-gray-700">{plan?.dailyCalorieTarget || "—"}</span> kcal
              </p>
            </div>

            <div className="flex gap-2">
              <input
                type="number"
                value={calorieInput}
                onChange={(e) => setCalorieInput(e.target.value)}
                placeholder="Add calories"
                className="input-field text-sm"
                onKeyDown={(e) => e.key === "Enter" && handleLogCalories()}
              />
              <button onClick={handleLogCalories} className="btn-primary px-4 py-2 text-sm">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
              </button>
            </div>
          </div>

          <MuscleModelSlot muscleGroups={selectedExercise?.muscleGroups || []} />
        </div>
      </div>

      <div className="mt-6">
        <AccountabilityPartnerCard />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-xl bg-gold-50 flex items-center justify-center">
              <svg className="w-5 h-5 text-gold-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Recent Calories</h2>
              <p className="text-xs text-gray-500">Last 7 days of intake</p>
            </div>
          </div>
          {calorieHistory.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={calorieHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#6b7280" }} axisLine={false} tickLine={false} tickFormatter={(d) => d.slice(5)} />
                <YAxis tick={{ fontSize: 10, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: "#002f59", color: "#fff", border: "none", borderRadius: 8, fontSize: 12 }} labelStyle={{ color: "#E5A823" }} />
                <Bar dataKey="calories" fill="#E5A823" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-52 flex items-center justify-center text-gray-400 text-sm">No calorie data yet</div>
          )}
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-xl bg-primary-50 flex items-center justify-center">
              <svg className="w-5 h-5 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" /><path strokeLinecap="round" strokeLinejoin="round" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" /></svg>
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Muscle Focus</h2>
              <p className="text-xs text-gray-500">Distribution across your plan</p>
            </div>
          </div>
          {muscleData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={muscleData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={40} paddingAngle={2} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false} style={{ fontSize: 10 }}>
                  {muscleData.map((_, i) => (
                    <Cell key={i} fill={["#0055A2", "#E5A823", "#004a8c", "#c9921d", "#2677c7", "#f0c04a", "#003d73", "#faeabb"][i % 8]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "#002f59", color: "#fff", border: "none", borderRadius: 8, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-52 flex items-center justify-center text-gray-400 text-sm">No plan data available</div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
