import { useState } from "react";
import { partnerApi } from "../services/api";

const REACTIONS = [
  { key: "great_job", emoji: "⭐", label: "Great job!", color: "from-yellow-400 to-amber-500", bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-700" },
  { key: "on_fire", emoji: "🔥", label: "On fire!", color: "from-orange-400 to-red-500", bg: "bg-orange-50", border: "border-orange-200", text: "text-orange-700" },
  { key: "keep_going", emoji: "💪", label: "Keep going!", color: "from-blue-400 to-blue-600", bg: "bg-blue-50", border: "border-blue-200", text: "text-blue-700" },
  { key: "you_got_this", emoji: "🙌", label: "You got this!", color: "from-emerald-400 to-green-600", bg: "bg-emerald-50", border: "border-emerald-200", text: "text-emerald-700" },
  { key: "lets_crush_it", emoji: "🏃", label: "Let's crush it!", color: "from-violet-400 to-purple-600", bg: "bg-violet-50", border: "border-violet-200", text: "text-violet-700" },
  { key: "did_you_workout", emoji: "👀", label: "Did you work out?", color: "from-sky-400 to-cyan-600", bg: "bg-sky-50", border: "border-sky-200", text: "text-sky-700" },
  { key: "no_excuses", emoji: "😤", label: "No excuses!", color: "from-red-400 to-rose-600", bg: "bg-red-50", border: "border-red-200", text: "text-red-700" },
  { key: "step_it_up", emoji: "📈", label: "Step it up!", color: "from-amber-500 to-orange-600", bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-700" },
  { key: "dont_slack", emoji: "⏰", label: "Don't slack!", color: "from-rose-400 to-pink-600", bg: "bg-rose-50", border: "border-rose-200", text: "text-rose-700" },
  { key: "push_harder", emoji: "🚀", label: "Push harder!", color: "from-indigo-400 to-blue-700", bg: "bg-indigo-50", border: "border-indigo-200", text: "text-indigo-700" },
];

function NudgeModal({ isOpen, onClose, partnerName, onNudgeSent }) {
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  if (!isOpen) return null;

  const handleSend = async () => {
    if (!selected) return;
    setSending(true);
    try {
      await partnerApi.sendNudge({ reaction: selected, message });
      setSent(true);
      if (onNudgeSent) onNudgeSent();
      setTimeout(() => {
        setSent(false);
        setSelected(null);
        setMessage("");
        onClose();
      }, 1500);
    } catch (err) {
      console.error("Nudge send failed:", err);
    } finally {
      setSending(false);
    }
  };

  const selectedReaction = REACTIONS.find((r) => r.key === selected);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in"
        style={{ animation: "slideDown 250ms ease-out" }}>

        {sent && (
          <div className="absolute inset-0 z-10 bg-white/95 flex flex-col items-center justify-center gap-3">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
              <svg className="w-8 h-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-lg font-bold text-gray-900">Nudge sent!</p>
            <p className="text-sm text-gray-500">{partnerName} will get your message</p>
          </div>
        )}

        <div className="px-6 py-4 bg-gradient-to-r from-primary-700 to-primary-800">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Send a Nudge</h3>
              <p className="text-xs text-primary-200 mt-0.5">to {partnerName}</p>
            </div>
            <button onClick={onClose} className="text-primary-300 hover:text-white transition-colors p-1">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="px-6 pt-5 pb-3">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Pick a reaction</p>
          <div className="grid grid-cols-5 gap-2">
            {REACTIONS.map((r) => (
              <button
                key={r.key}
                onClick={() => setSelected(r.key)}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all duration-200 ${
                  selected === r.key
                    ? `${r.border} ${r.bg} scale-105 shadow-md`
                    : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"
                }`}
              >
                <span className="text-2xl">{r.emoji}</span>
                <span className={`text-[9px] font-semibold leading-tight text-center ${
                  selected === r.key ? r.text : "text-gray-500"
                }`}>
                  {r.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="px-6 pb-2">
          <div className="flex items-center justify-between text-[9px] text-gray-400 font-medium px-1">
            <span>✨ Encouraging</span>
            <span>🔥 Tough love</span>
          </div>
        </div>

        <div className="px-6 pb-4">
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
            Add a message <span className="font-normal text-gray-400">(optional)</span>
          </label>
          <div className="relative">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value.slice(0, 200))}
              placeholder={`Say something to ${partnerName}...`}
              rows={2}
              className="input-field text-sm resize-none pr-16"
            />
            <span className="absolute bottom-2.5 right-3 text-[10px] text-gray-400">
              {message.length}/200
            </span>
          </div>
        </div>

        <div className="px-6 pb-5">
          <button
            onClick={handleSend}
            disabled={!selected || sending}
            className={`w-full py-3 rounded-xl font-bold text-sm transition-all duration-200 flex items-center justify-center gap-2 ${
              selected
                ? `bg-gradient-to-r from-gold-500 to-gold-600 text-primary-900 shadow-lg hover:shadow-xl hover:scale-[1.01] active:scale-[0.99]`
                : "bg-gray-100 text-gray-400 cursor-not-allowed"
            }`}
          >
            {sending ? (
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white" />
            ) : (
              <>
                <span>{selectedReaction?.emoji || "👆"}</span>
                <span>{selected ? `Send ${selectedReaction.label}` : "Pick a reaction first"}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default NudgeModal;
export { REACTIONS };
