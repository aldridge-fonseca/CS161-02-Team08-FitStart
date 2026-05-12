import { REACTIONS } from "./NudgeModal";

const reactionMap = {};
REACTIONS.forEach((r) => {
  reactionMap[r.key] = r;
});

function timeAgo(dateStr) {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = now - d;
  const mins = Math.floor(diff / 60000);
  const hrs = Math.floor(mins / 60);
  const days = Math.floor(hrs / 24);

  if (days === 0) {
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    return `${hrs}h ago`;
  }
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;

  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function NudgeHistory({ nudges, type = "received" }) {
  if (!nudges || nudges.length === 0) {
    return (
      <div className="text-center py-6">
        <p className="text-xs text-gray-400">
          {type === "received" ? "No nudges received yet" : "No nudges sent yet"}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {nudges.slice(0, 12).map((nudge) => {
        const r = reactionMap[nudge.reaction] || { emoji: "💬", label: nudge.reaction, bg: "bg-gray-50", text: "text-gray-600", border: "border-gray-200" };
        const personName = type === "received"
          ? nudge.senderId?.name || "Partner"
          : nudge.receiverId?.name || "Partner";

        return (
          <div
            key={nudge._id}
            className={`flex items-start gap-3 p-3 rounded-xl border ${r.border} ${r.bg} transition-all duration-200 hover:shadow-sm`}
          >
            <span className="text-xl flex-shrink-0 mt-0.5">{r.emoji}</span>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-gray-800">
                {type === "received" ? (
                  <><span className={r.text}>{personName}</span> sent you a nudge</>
                ) : (
                  <>You nudged <span className={r.text}>{personName}</span></>
                )}
              </p>
              <p className={`text-[11px] font-medium ${r.text} mt-0.5`}>{r.label}</p>
              {nudge.message && (
                <p className="text-xs text-gray-600 mt-1 italic">"{nudge.message}"</p>
              )}
            </div>
            <span className="text-[10px] text-gray-400 flex-shrink-0 mt-0.5">
              {timeAgo(nudge.createdAt)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default NudgeHistory;
