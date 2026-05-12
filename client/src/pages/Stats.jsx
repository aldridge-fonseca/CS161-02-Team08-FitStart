import { useState, useEffect } from "react";
import api from "../services/api";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceLine,
} from "recharts";

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-primary-800 text-white px-3 py-2 rounded-lg shadow-lg text-sm">
      <p className="font-medium">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-gold-300">{p.name}: <span className="font-bold text-white">{p.value}</span></p>
      ))}
    </div>
  );
};

function HeatMapGrid({ streakData }) {
  const sorted = [...streakData].sort((a, b) => new Date(a.date) - new Date(b.date));
  const last28 = sorted.slice(-28);
  while (last28.length < 28) last28.unshift({ date: "", completed: false });

  const rows = [];
  for (let r = 0; r < 4; r++) {
    rows.push(last28.slice(r * 7, r * 7 + 7));
  }
  const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <div className="w-full">
      <div className="grid grid-cols-7 gap-1 mb-1">
        {dayLabels.map((d) => (
          <div key={d} className="text-center text-[10px] text-gray-400 font-medium">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {rows.flat().map((day, i) => (
          <div
            key={i}
            title={day.date ? `${day.date}: ${day.completed ? "Completed" : "Inactive"}` : ""}
            className={`aspect-square rounded-sm transition-all duration-150 ${
              !day.date ? "bg-gray-50" : day.completed ? "bg-primary-500 shadow-sm" : "bg-gray-100"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

const PIE_COLORS = ["#0055A2", "#E5A823", "#004a8c", "#c9921d", "#2677c7", "#f0c04a", "#003d73", "#faeabb", "#80b3e6", "#f5d47a"];

function Stats() {
  const [weightData, setWeightData] = useState([]);
  const [calorieData, setCalorieData] = useState([]);
  const [streakData, setStreakData] = useState([]);
  const [weeklyData, setWeeklyData] = useState([]);
  const [muscleData, setMuscleData] = useState([]);
  const [exerciseVolumeData, setExerciseVolumeData] = useState([]);
  const [bmiData, setBmiData] = useState([]);
  const [overview, setOverview] = useState(null);
  const [partnerStats, setPartnerStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState("progress");

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        fetchStats();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  const fetchStats = async () => {
    setRefreshing(true);
    try {
      const [weightRes, calorieRes, streakRes, weeklyRes, muscleRes, volRes, bmiRes, overviewRes, partnerRes] = await Promise.all([
        api.get("/stats/weight").catch(() => ({ data: [] })),
        api.get("/stats/calories").catch(() => ({ data: [] })),
        api.get("/stats/streaks").catch(() => ({ data: [] })),
        api.get("/stats/weekly-summary").catch(() => ({ data: [] })),
        api.get("/stats/muscles").catch(() => ({ data: [] })),
        api.get("/stats/exercise-volume").catch(() => ({ data: [] })),
        api.get("/stats/bmi").catch(() => ({ data: [] })),
        api.get("/stats/overview").catch(() => null),
        api.get("/partners/stats").catch(() => null),
      ]);
      setWeightData(weightRes.data);
      setCalorieData(calorieRes.data);
      setStreakData(streakRes.data);
      setWeeklyData(weeklyRes.data);
      setMuscleData(muscleRes.data);
      setExerciseVolumeData(volRes.data);
      setBmiData(bmiRes.data);
      if (overviewRes) setOverview(overviewRes.data);
      if (partnerRes) setPartnerStats(partnerRes.data);
    } catch (err) {
      console.error("Stats fetch error:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-200 border-t-primary-500"></div>
      </div>
    );
  }

  const EmptyState = ({ icon, title, subtitle }) => (
    <div className="h-64 flex flex-col items-center justify-center text-center px-4">
      <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-3">
        <svg className="w-7 h-7 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d={icon} />
        </svg>
      </div>
      <p className="text-gray-600 font-medium">{title}</p>
      <p className="text-gray-400 text-sm mt-1">{subtitle}</p>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{activeTab === "partner" ? "Partner Insights" : "Your Stats"}</h1>
          <p className="text-gray-500 mt-1">{activeTab === "partner" ? "See how your partner is doing" : "Track your progress over time"}</p>
        </div>
        <button
          onClick={fetchStats}
          disabled={refreshing}
          className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-all shadow-sm"
          title="Refresh stats"
        >
          <svg className={`w-4 h-4 text-gray-500 ${refreshing ? "animate-spin" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>

      <div className="flex items-center gap-1 mb-6 border-b border-gray-200">
        <button
          onClick={() => setActiveTab("progress")}
          className={`px-4 py-3 text-sm font-semibold transition-all border-b-2 ${
            activeTab === "progress"
              ? "border-gold-500 text-primary-700"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          My Progress
        </button>
        <button
          onClick={() => setActiveTab("partner")}
          className={`px-4 py-3 text-sm font-semibold transition-all border-b-2 ${
            activeTab === "partner"
              ? "border-gold-500 text-primary-700"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          Partner Insights
        </button>
      </div>

      {activeTab === "progress" ? (
      <>
        {overview && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="card p-5 border-l-4 border-l-gold-500">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gold-50 flex items-center justify-center">
                  <svg className="w-5 h-5 text-gold-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" /></svg>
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-xl bg-primary-50 flex items-center justify-center">
              <svg className="w-5 h-5 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Weight Trend</h2>
              <p className="text-xs text-gray-500">From weekly check-ins</p>
            </div>
          </div>
          {weightData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={weightData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                <YAxis domain={["auto", "auto"]} tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                {overview?.goalWeight && <ReferenceLine y={overview.goalWeight} stroke="#E5A823" strokeDasharray="5 5" label={{ value: "Goal", fill: "#E5A823", fontSize: 11, position: "right" }} />}
                <Line type="monotone" dataKey="weight" stroke="#0055A2" strokeWidth={2.5} dot={{ fill: "#0055A2", r: 4, strokeWidth: 2, stroke: "#fff" }} activeDot={{ r: 6, fill: "#E5A823" }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState icon="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" title="No weight data yet" subtitle="Complete a weekly check-in to track your weight trend" />
          )}
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-xl bg-gold-50 flex items-center justify-center">
              <svg className="w-5 h-5 text-gold-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" /></svg>
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Calorie History</h2>
              <p className="text-xs text-gray-500">Daily intake tracking</p>
            </div>
          </div>
          {calorieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={calorieData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                {overview?.activePlan?.dailyCalorieTarget && <ReferenceLine y={overview.activePlan.dailyCalorieTarget} stroke="#0055A2" strokeDasharray="5 5" label={{ value: "Target", fill: "#0055A2", fontSize: 11, position: "right" }} />}
                <Bar dataKey="calories" fill="#E5A823" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState icon="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" title="No calorie data yet" subtitle="Start logging your meals on the Dashboard" />
          )}
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-xl bg-primary-50 flex items-center justify-center">
              <svg className="w-5 h-5 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Weekly Performance</h2>
              <p className="text-xs text-gray-500">Exercise completion rate per week</p>
            </div>
          </div>
          {weeklyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient id="gradCompletion" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0055A2" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#0055A2" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="week" tick={{ fontSize: 10, fill: "#6b7280" }} axisLine={false} tickLine={false} tickFormatter={(w) => `Wk ${w.slice(5)}`} />
                <YAxis tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} domain={[0, 100]} unit="%" />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="completionRate" stroke="#0055A2" strokeWidth={2.5} fill="url(#gradCompletion)" name="Completion %" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState icon="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" title="No weekly data yet" subtitle="Complete a full week to see your performance trend" />
          )}
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-xl bg-rose-50 flex items-center justify-center">
              <svg className="w-5 h-5 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" /><path strokeLinecap="round" strokeLinejoin="round" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" /></svg>
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Muscle Group Focus</h2>
              <p className="text-xs text-gray-500">How your plan targets different muscles</p>
            </div>
          </div>
          {muscleData.length > 0 ? (() => {
            const majorGroups = {
              "Upper Body": ["chest", "shoulders", "triceps", "biceps", "brachialis", "forearms"],
              "Back": ["back", "lats", "trapezius"],
              "Core": ["core", "obliques", "serratus"],
              "Lower Body": ["legs", "quads", "hamstrings", "glutes", "calves"],
              "Full Body": ["full_body"],
            };
            const grouped = Object.entries(majorGroups).map(([group, muscles]) => ({
              name: group,
              value: muscleData.filter((m) => muscles.includes(m.name)).reduce((sum, m) => sum + m.value, 0),
            })).filter((g) => g.value > 0);
            const total = grouped.reduce((s, g) => s + g.value, 0);
            return (
              <div className="flex flex-col lg:flex-row items-center gap-4">
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={grouped} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} innerRadius={50} paddingAngle={2}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                      fontSize={11}
                    >
                      {grouped.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: "#002f59", color: "#fff", border: "none", borderRadius: 8, fontSize: 12 }}
                      formatter={(val) => `${total > 0 ? Math.round((val / total) * 100) : 0}%`}
                    />
                    <Legend iconType="circle" iconSize={8} formatter={(value) => <span className="text-xs text-gray-600">{value}</span>} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            );
          })() : (
            <EmptyState icon="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" title="No plan data" subtitle="Generate a fitness plan to see muscle distribution" />
          )}
        </div>

        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-xl bg-green-50 flex items-center justify-center">
              <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Activity Heatmap</h2>
              <p className="text-xs text-gray-500">Your daily exercise consistency</p>
            </div>
          </div>
          {streakData.length > 0 ? (
            <div>
              <HeatMapGrid streakData={streakData} />
              <div className="flex items-center gap-4 mt-4 text-xs text-gray-500">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-sm bg-gray-100"></div>
                  <span>Inactive</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-sm bg-primary-300"></div>
                  <span>Partial</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-sm bg-primary-500"></div>
                  <span>Completed</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-sm bg-gold-500"></div>
                  <span>Streak</span>
                </div>
              </div>
            </div>
          ) : (
            <EmptyState icon="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" title="No activity data yet" subtitle="Complete exercises to build your streak!" />
          )}
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
              <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Exercise Volume</h2>
              <p className="text-xs text-gray-500">Total sets and reps completed per day</p>
            </div>
          </div>
          {exerciseVolumeData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={exerciseVolumeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="left" tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" iconSize={8} formatter={(value) => <span className="text-xs text-gray-600">{value}</span>} />
                <Line yAxisId="left" type="monotone" dataKey="totalSets" stroke="#0055A2" strokeWidth={2} dot={false} name="Sets" />
                <Line yAxisId="right" type="monotone" dataKey="totalReps" stroke="#E5A823" strokeWidth={2} dot={false} name="Reps" />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState icon="M4 6h16M4 12h16M4 18h16" title="No exercise data yet" subtitle="Complete workouts to track your volume over time" />
          )}
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-xl bg-green-50 flex items-center justify-center">
              <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Calorie Adherence</h2>
              <p className="text-xs text-gray-500">How often you hit your daily target</p>
            </div>
          </div>
          {overview?.calorieAdherencePercent !== undefined ? (
            <div className="flex flex-col items-center">
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={[
                      { name: "On Target", value: overview.calorieAdherencePercent },
                      { name: "Off Target", value: 100 - overview.calorieAdherencePercent },
                    ]}
                    cx="50%" cy="50%" innerRadius={65} outerRadius={85}
                    startAngle={90} endAngle={-270}
                    dataKey="value" stroke="none"
                  >
                    <Cell fill="#22c55e" />
                    <Cell fill="#e5e7eb" />
                  </Pie>
                  <Tooltip contentStyle={{ background: "#002f59", color: "#fff", border: "none", borderRadius: 8, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="text-center -mt-4">
                <p className="text-3xl font-bold text-gray-900">{overview.calorieAdherencePercent}<span className="text-lg text-gray-400">%</span></p>
                <p className="text-xs text-gray-500 mt-0.5">Within ±200 cal of target</p>
              </div>
              {overview?.activePlan?.dailyCalorieTarget && (
                <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
                  <span className="w-2 h-2 rounded-full bg-green-500" />
                  <span>Target: {overview.activePlan.dailyCalorieTarget} cal/day</span>
                </div>
              )}
            </div>
          ) : (
            <EmptyState icon="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" title="No calorie data yet" subtitle="Log your meals to see how well you hit your target" />
          )}
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-xl bg-purple-50 flex items-center justify-center">
              <svg className="w-5 h-5 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">BMI Trend</h2>
              <p className="text-xs text-gray-500">Body mass index from your check-ins</p>
            </div>
          </div>
          {bmiData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={bmiData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} tickFormatter={(d) => d.slice(5)} />
                <YAxis tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} domain={["auto", "auto"]} />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine y={18.5} stroke="#22c55e" strokeDasharray="3 3" label={{ value: "Underweight", fill: "#22c55e", fontSize: 10, position: "insideBottomLeft" }} />
                <ReferenceLine y={25} stroke="#E5A823" strokeDasharray="3 3" label={{ value: "Overweight", fill: "#E5A823", fontSize: 10, position: "insideBottomLeft" }} />
                <ReferenceLine y={30} stroke="#ef4444" strokeDasharray="3 3" label={{ value: "Obese", fill: "#ef4444", fontSize: 10, position: "insideBottomLeft" }} />
                <Line type="monotone" dataKey="bmi" stroke="#0055A2" strokeWidth={2.5} dot={{ fill: "#0055A2", r: 4, strokeWidth: 2, stroke: "#fff" }} activeDot={{ r: 6, fill: "#E5A823" }} name="BMI" />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState icon="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" title="No BMI data yet" subtitle="Complete a weekly check-in to track your BMI trend" />
          )}
        </div>
      </div>
      </>
      ) : (
      <div className="space-y-6">
        {!partnerStats?.hasPartner ? (
          <div className="card p-12 text-center">
            <div className="w-16 h-16 rounded-2xl bg-primary-50 flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h2 className="text-lg font-bold text-gray-900 mb-2">No Partner Yet</h2>
            <p className="text-gray-500 text-sm max-w-md mx-auto mb-4">Get an accountability partner to unlock insights about their progress and know when to send nudges.</p>
            <button
              onClick={() => window.location.href = "/dashboard"}
              className="btn-primary px-6 py-2.5 text-sm"
            >
              Find a Partner
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="card p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-lg">
                    <span className="text-primary-900 font-bold text-lg">{partnerStats.partner?.name?.charAt(0)?.toUpperCase() || "P"}</span>
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">{partnerStats.partner?.name || "Partner"}</p>
                    <p className="text-xs text-gray-500">Your accountability partner</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-primary-50 rounded-xl p-3 text-center">
                    <p className="text-2xl font-bold text-primary-700">{partnerStats.partner?.streak || 0}</p>
                    <p className="text-[11px] text-primary-500 font-medium uppercase tracking-wider">Day Streak</p>
                  </div>
                  <div className="bg-gold-50 rounded-xl p-3 text-center">
                    <p className="text-2xl font-bold text-gold-700">{partnerStats.partner?.daysLogged || 0}/7</p>
                    <p className="text-[11px] text-gold-600 font-medium uppercase tracking-wider">This Week</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-2 card p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-9 h-9 rounded-xl bg-primary-50 flex items-center justify-center">
                    <svg className="w-5 h-5 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">Nudge Suggestions</h2>
                    <p className="text-xs text-gray-500">Based on your partner&apos;s recent activity</p>
                  </div>
                </div>
                {partnerStats.partner?.daysLogged === 0 ? (
                  <div className="bg-red-50 border border-red-100 rounded-xl p-4 flex items-center gap-3">
                    <span className="text-xl">⚠️</span>
                    <div>
                      <p className="text-sm font-semibold text-red-700">Your partner hasn&apos;t logged in a while</p>
                      <p className="text-xs text-red-500">Send them a nudge to get them back on track!</p>
                    </div>
                  </div>
                ) : partnerStats.partner?.streak >= 3 ? (
                  <div className="bg-green-50 border border-green-100 rounded-xl p-4 flex items-center gap-3">
                    <span className="text-xl">🔥</span>
                    <div>
                      <p className="text-sm font-semibold text-green-700">Your partner is on a {partnerStats.partner.streak}-day streak!</p>
                      <p className="text-xs text-green-500">Send them encouragement to keep it going.</p>
                    </div>
                  </div>
                ) : partnerStats.partner?.daysLogged >= 1 ? (
                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-center gap-3">
                    <span className="text-xl">💪</span>
                    <div>
                      <p className="text-sm font-semibold text-blue-700">Your partner logged activity this week</p>
                      <p className="text-xs text-blue-500">Keep the momentum going with a motivational nudge.</p>
                    </div>
                  </div>
                ) : (
                  <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 flex items-center gap-3">
                    <span className="text-xl">📊</span>
                    <div>
                      <p className="text-sm font-semibold text-gray-700">Not much activity from your partner recently</p>
                      <p className="text-xs text-gray-500">A friendly nudge might be just what they need.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-xl bg-green-50 flex items-center justify-center">
                  <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Partner&apos;s Weekly Activity</h2>
                  <p className="text-xs text-gray-500">Which days they logged workouts this week</p>
                </div>
              </div>
              <div className="grid grid-cols-7 gap-2 w-full">
                {partnerStats.partner?.weekActivity?.map((active, i) => {
                  const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
                  return (
                    <div key={i} className="flex flex-col items-center gap-1.5">
                      <div className={`w-full aspect-square rounded-lg transition-all ${active ? "bg-primary-500 shadow-sm" : "bg-gray-100"}`} />
                      <span className="text-[10px] text-gray-500 font-medium">{dayNames[i]}</span>
                    </div>
                  );
                }) || (
                  <p className="text-sm text-gray-400">No activity data available</p>
                )}
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-xl bg-gold-50 flex items-center justify-center">
                  <svg className="w-5 h-5 text-gold-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Nudge History</h2>
                  <p className="text-xs text-gray-500">Your nudge exchanges with your partner</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-primary-50 rounded-xl p-4 text-center">
                  <p className="text-3xl font-bold text-primary-700">{partnerStats.nudgeStats?.sent || 0}</p>
                  <p className="text-xs text-primary-500 font-medium mt-1">Sent</p>
                </div>
                <div className="bg-gold-50 rounded-xl p-4 text-center">
                  <p className="text-3xl font-bold text-gold-700">{partnerStats.nudgeStats?.received || 0}</p>
                  <p className="text-xs text-gold-600 font-medium mt-1">Received</p>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 rounded-xl bg-primary-50 flex items-center justify-center">
                  <svg className="w-5 h-5 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" /></svg>
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Streak Comparison</h2>
                  <p className="text-xs text-gray-500">Who&apos;s been more consistent lately</p>
                </div>
              </div>
              {partnerStats?.myStreak !== undefined ? (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={[
                    { name: "You", streak: partnerStats.myStreak, fill: "#0055A2" },
                    { name: "Partner", streak: partnerStats.partner?.streak || 0, fill: "#E5A823" },
                  ]} layout="vertical" barSize={40}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                    <YAxis dataKey="name" type="category" tick={{ fontSize: 12, fill: "#374151", fontWeight: 500 }} axisLine={false} tickLine={false} width={60} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="streak" radius={[0, 6, 6, 0]} name="Day Streak">
                      {[
                        { name: "You", fill: "#0055A2" },
                        { name: "Partner", fill: "#E5A823" },
                      ].map((entry, i) => (
                        <Cell key={i} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState icon="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" title="No streak data" subtitle="Start logging workouts to compare streaks" />
              )}
            </div>

          </>
        )}
      </div>
      )}
    </div>
  );
}

export default Stats;
