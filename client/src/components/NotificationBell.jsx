import { useState, useEffect, useCallback } from "react";
import { notificationApi } from "../services/api";
import NotificationPanel from "./NotificationPanel";

function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [animate, setAnimate] = useState(false);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const res = await notificationApi.getUnreadCount();
      const newCount = res.data.count;
      if (newCount > unreadCount && unreadCount !== 0) {
        setAnimate(true);
        setTimeout(() => setAnimate(false), 600);
      }
      setUnreadCount(newCount);
    } catch (err) {
    }
  }, [unreadCount]);

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`relative p-2 rounded-lg transition-all duration-200 ${
          isOpen
            ? "bg-primary-600 text-gold-400"
            : "text-primary-100 hover:bg-primary-700 hover:text-white"
        }`}
        title="Notifications"
      >
        <svg
          className={`w-5 h-5 ${animate ? "animate-bell-ring" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.8}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"
          />
        </svg>

        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold shadow-lg ring-2 ring-primary-800">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      <NotificationPanel
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onUnreadCountChange={setUnreadCount}
      />
    </div>
  );
}

export default NotificationBell;
