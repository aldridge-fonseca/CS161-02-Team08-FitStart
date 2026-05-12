import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function Settings() {
  const { user, refreshUser } = useAuth();
  const [profileMsg, setProfileMsg] = useState("");
  const [passwordMsg, setPasswordMsg] = useState("");
  const [profileError, setProfileError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [profile, setProfile] = useState({
    name: user?.name || "",
    height: user?.height || "",
    weight: user?.weight || "",
    goalWeight: user?.goalWeight || "",
    activityLevel: user?.activityLevel || "sedentary",
    fitnessGoal: user?.fitnessGoal || "general_fitness",
  });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
  });

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileMsg("");
    setProfileError("");
    try {
      await api.put("/users/profile", {
        ...profile,
        height: Number(profile.height),
        weight: Number(profile.weight),
        goalWeight: Number(profile.goalWeight),
      });
      await refreshUser();
      setProfileMsg("Profile updated successfully");
    } catch (err) {
      setProfileError(err.response?.data?.error || "Update failed");
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordMsg("");
    setPasswordError("");
    if (passwords.newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters");
      return;
    }
    try {
      await api.put("/users/password", passwords);
      setPasswordMsg("Password changed successfully");
      setPasswords({ currentPassword: "", newPassword: "" });
    } catch (err) {
      setPasswordError(err.response?.data?.error || "Password change failed");
    }
  };

  const handleRegenPlan = async () => {
    try {
      await api.post("/plan/generate");
      setProfileMsg("New fitness plan generated!");
    } catch (err) {
      setProfileError(err.response?.data?.error || "Plan generation failed");
    }
  };

  const Alert = ({ type, message }) => (
    <div className={`text-sm px-4 py-3 rounded-lg mb-5 flex items-center gap-2 border ${
      type === "success" ? "bg-green-50 text-green-700 border-green-100" : "bg-red-50 text-red-600 border-red-100"
    }`}>
      <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
        {type === "success" ? (
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
        ) : (
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"/>
        )}
      </svg>
      {message}
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 mt-1">Manage your profile, goals, and account</p>
      </div>

      <form onSubmit={handleProfileSubmit} className="card p-6 mb-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-xl bg-primary-50 flex items-center justify-center">
            <svg className="w-5 h-5 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">Profile & Goals</h2>
            <p className="text-xs text-gray-500">Update your personal information and fitness targets</p>
          </div>
        </div>

        {profileMsg && <Alert type="success" message={profileMsg} />}
        {profileError && <Alert type="error" message={profileError} />}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Name</label>
            <input type="text" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Height (inches)</label>
            <input type="number" value={profile.height} onChange={(e) => setProfile({ ...profile, height: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Current Weight (lbs)</label>
            <input type="number" value={profile.weight} onChange={(e) => setProfile({ ...profile, weight: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Goal Weight (lbs)</label>
            <input type="number" value={profile.goalWeight} onChange={(e) => setProfile({ ...profile, goalWeight: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Activity Level</label>
            <select value={profile.activityLevel} onChange={(e) => setProfile({ ...profile, activityLevel: e.target.value })} className="input-field bg-white">
              <option value="sedentary">Sedentary</option>
              <option value="light">Light</option>
              <option value="moderate">Moderate</option>
              <option value="active">Active</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Fitness Goal</label>
            <select value={profile.fitnessGoal} onChange={(e) => setProfile({ ...profile, fitnessGoal: e.target.value })} className="input-field bg-white">
              <option value="lose_weight">Lose Weight</option>
              <option value="build_muscle">Build Muscle</option>
              <option value="general_fitness">General Fitness</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="submit" className="btn-primary">Save Changes</button>
          <button type="button" onClick={handleRegenPlan} className="btn-gold flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
            Regenerate Plan
          </button>
        </div>
      </form>

      <form onSubmit={handlePasswordSubmit} className="card p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-xl bg-gold-50 flex items-center justify-center">
            <svg className="w-5 h-5 text-gold-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">Security</h2>
            <p className="text-xs text-gray-500">Update your password</p>
          </div>
        </div>

        {passwordMsg && <Alert type="success" message={passwordMsg} />}
        {passwordError && <Alert type="error" message={passwordError} />}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Current Password</label>
            <input type="password" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} required className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">New Password</label>
            <input type="password" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} required className="input-field" />
          </div>
        </div>

        <button type="submit" className="btn-primary">Change Password</button>
      </form>
    </div>
  );
}

export default Settings;
