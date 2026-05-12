import { useState, useEffect, useRef } from "react";
import { notificationApi } from "../services/api";
import NotificationItem from "./NotificationItem";

function NotificationPanel({ isOpen, onClose, onUnreadCountChange }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("all");
  const panelRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        onClose();
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen, filter]);

  async function fetchNotifications() {
    setLoading(true);
    try {
      await notificationApi.generate();
      const params = filter === "unread" ? { unreadOnly: "true" } : {};
      const res = await notificationApi.getAll(params);
      setNotifications(res.data.notifications);
      setUnreadCount(res.data.unreadCount);
      onUnreadCountChange(res.data.unreadCount);
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleMarkRead(id) {
    try {
      await notificationApi.markRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n))
      );
      const newCount = Math.max(0, unreadCount - 1);
      setUnreadCount(newCount);
      onUnreadCountChange(newCount);
    } catch (err) {
      console.error("Failed to mark read:", err);
    }
  }

  async function handleMarkAllRead() {
    try {
      await notificationApi.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
      onUnreadCountChange(0);
    } catch (err) {
      console.error("Failed to mark all read:", err);
    }
  }

  async function handleDismiss(id) {
    try {
      const notif = notifications.find((n) => n._id === id);
      await notificationApi.dismiss(id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      if (notif && !notif.read) {
        const newCount = Math.max(0, unreadCount - 1);
        setUnreadCount(newCount);
        onUnreadCountChange(newCount);
      }
    } catch (err) {
      console.error("Failed to dismiss:", err);
    }
  }

  if (!isOpen) return null;

  return (
    <div
      ref={panelRef}
      className="absolute right-0 top-full mt-2 w-96 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 overflow-hidden animate-in"
      style={{
        animation: "slideDown 200ms ease-out",
      }}
    >
      <div className="px-4 py-3 bg-gradient-to-r from-primary-700 to-primary-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-bold text-white">Notifications</h3>
          {unreadCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-gold-500 text-primary-900 text-[10px] font-bold">
              {unreadCount} new
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="text-[11px] text-primary-200 hover:text-white font-medium transition-colors"
            >
              Mark all read
            </button>
          )}
        </div>
      </div>

      <div className="flex border-b border-gray-100">
        <button
          onClick={() => setFilter("all")}
          className={`flex-1 py-2 text-xs font-semibold transition-colors ${
            filter === "all"
              ? "text-primary-600 border-b-2 border-primary-500 bg-primary-50/50"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          All
        </button>
        <button
          onClick={() => setFilter("unread")}
          className={`flex-1 py-2 text-xs font-semibold transition-colors ${
            filter === "unread"
              ? "text-primary-600 border-b-2 border-primary-500 bg-primary-50/50"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Unread
        </button>
      </div>

      <div className="max-h-[400px] overflow-y-auto divide-y divide-gray-100">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-6 w-6 border-2 border-primary-200 border-t-primary-500" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4">
            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
              <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
              </svg>
            </div>
            <p className="text-sm font-semibold text-gray-700">You're all caught up!</p>
            <p className="text-xs text-gray-400 mt-1">No notifications to show.</p>
          </div>
        ) : (
          notifications.map((notif) => (
            <NotificationItem
              key={notif._id}
              notification={notif}
              onMarkRead={handleMarkRead}
              onDismiss={handleDismiss}
            />
          ))
        )}
      </div>

      {notifications.length > 0 && (
        <div className="px-4 py-2 bg-gray-50 border-t border-gray-100">
          <p className="text-[10px] text-gray-400 text-center">
            Showing {notifications.length} notification{notifications.length !== 1 ? "s" : ""}
          </p>
        </div>
      )}
    </div>
  );
}

export default NotificationPanel;
