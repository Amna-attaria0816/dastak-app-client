import { useEffect, useRef } from "react";
import { useNotifications } from "../context/NotificationContext.jsx";

// Runs `handler` every time the server pushes `event` over Socket.IO.
// The handler is kept in a ref so pages never have to re-subscribe when their state changes.
export default function useSocketEvent(event, handler) {
  const { socket } = useNotifications();
  const saved = useRef(handler);
  saved.current = handler;

  useEffect(() => {
    if (!socket) return;
    const listener = (payload) => saved.current(payload);
    socket.on(event, listener);
    return () => socket.off(event, listener);
  }, [socket, event]);
}
