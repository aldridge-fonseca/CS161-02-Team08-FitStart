const MUSCLE_COLORS = {
  chest: "bg-red-500", back: "bg-blue-500", shoulders: "bg-purple-500",
  biceps: "bg-pink-500", triceps: "bg-indigo-500", core: "bg-gold-500",
  obliques: "bg-amber-500", quads: "bg-emerald-500", hamstrings: "bg-teal-500",
  glutes: "bg-orange-500", calves: "bg-cyan-500", legs: "bg-green-500",
  cardio: "bg-red-400", full_body: "bg-primary-500",
};

const MUSCLE_LABELS = {
  chest: "Chest", back: "Back", shoulders: "Shoulders",
  biceps: "Biceps", triceps: "Triceps", core: "Core",
  obliques: "Obliques", quads: "Quadriceps", hamstrings: "Hamstrings",
  glutes: "Glutes", calves: "Calves", legs: "Legs",
  cardio: "Cardio", full_body: "Full Body",
};

function MuscleModelSlot({ muscleGroups = [] }) {
  return (
    <div className="card p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-9 h-9 rounded-xl bg-primary-50 flex items-center justify-center">
          <svg className="w-5 h-5 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </div>
        <div>
          <h3 className="text-sm font-bold text-gray-900">Targeted Muscles</h3>
          <p className="text-xs text-gray-500">{muscleGroups.length > 0 ? `${muscleGroups.length} muscle group${muscleGroups.length > 1 ? "s" : ""} engaged` : "Select an exercise"}</p>
        </div>
      </div>

      {muscleGroups.length > 0 ? (
        <div className="space-y-2">
          {muscleGroups.map((mg) => (
            <div key={mg} className="flex items-center gap-3 p-2.5 rounded-lg bg-gray-50 border border-gray-100">
              <div className={`w-3 h-3 rounded-full ${MUSCLE_COLORS[mg] || "bg-gray-400"} flex-shrink-0`}></div>
              <span className="text-sm font-medium text-gray-800 flex-1">{MUSCLE_LABELS[mg] || mg}</span>
              <span className="text-xs text-gray-400 font-medium uppercase">{mg.includes("cardio") ? "Endurance" : "Strength"}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-6 bg-gray-50 rounded-xl border border-gray-100">
          <svg className="w-10 h-10 text-gray-300 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          <p className="text-xs text-gray-400">Click an exercise to view muscles</p>
        </div>
      )}
    </div>
  );
}

export default MuscleModelSlot;
