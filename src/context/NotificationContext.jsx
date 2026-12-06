import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { io } from "socket.io-client";
import api, { API_URL } from "../api/axios.js";
import { useAuth } from "./AuthContext.jsx";
import { useToast } from "./ToastContext.jsx";

const NotificationContext = createContext(null);
export const useNotifications = () => useContext(NotificationContext);

export function NotificationProvider({ children }) {
  const { user, token } = useAuth();
  const toast = useToast();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  // The socket lives in state (not a ref) so pages can subscribe to it as soon as it exists
  const [socket, setSocket] = useState(null);

  const refresh = useCallback(async () => {
    const [list, count] = await Promise.all([
      api.get("/notifications", { params: { limit: 30 } }),
      api.get("/notifications/unread-count"),
    ]);
    setNotifications(list.data.notifications);
    setUnreadCount(count.data.count);
  }, []);

  useEffect(() => {
    if (!user || !token) {
      setNotifications([]);
      setUnreadCount(0);
      setSocket(null);
      return;
    }

    refresh().catch(() => {});

    // Open the live connection. The server checks this token before accepting us.
    const connection = io(API_URL, { auth: { token } });
    setSocket(connection);

    connection.on("notification:new", (notification) => {
      setNotifications((current) => [notification, ...current]);
      setUnreadCount((count) => count + 1);
      toast.info(notification.title, notification.message);
    });

    return () => {
      connection.disconnect();
      setSocket(null);
    };
  }, [user, token, refresh]); // eslint-disable-line react-hooks/exhaustive-deps

  const markAsRead = async (id) => {
    const target = notifications.find((n) => n._id === id);
    if (!target || target.read) return;
    await api.patch(`/notifications/${id}/read`);
    setNotifications((current) => current.map((n) => (n._id === id ? { ...n, read: true } : n)));
    setUnreadCount((count) => Math.max(count - 1, 0));
  };

  const markAllRead = async () => {
    await api.patch("/notifications/read-all");
    setNotifications((current) => current.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, markAsRead, markAllRead, refresh, socket }}>
      {children}
    </NotificationContext.Provider>
  );
}
