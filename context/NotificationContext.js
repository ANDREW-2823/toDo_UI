"use client";
import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { todoService } from "@/lib/todoService";

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [reminders, setReminders] = useState([]);
  const [showReminders, setShowReminders] = useState(true);
  const [loading, setLoading] = useState(false);

  const notifiedTasksRef = useRef(new Set());

  const triggerSystemNotification = useCallback((tasks) => {
    if (!("Notification" in window) || Notification.permission !== "granted") return;

    tasks.forEach(task => {
      if (!notifiedTasksRef.current.has(task.id)) {
        new Notification("Task Reminder!", {
          body: `Don't forget: "${task.title}" is due soon!`,
          icon: "/favicon.ico" 
        });
        notifiedTasksRef.current.add(task.id);
      }
    });
  }, []);

  const fetchReminders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await todoService.getReminders();
      const tasks = res.data || [];
      setReminders(tasks);
      if (tasks.length > 0) {
        setShowReminders(true);
        triggerSystemNotification(tasks);
      }
    } catch (err) {
      console.error("Failed to fetch reminders:", err);
    } finally {
      setLoading(false);
    }
  }, [triggerSystemNotification]);

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
    fetchReminders();
  }, [fetchReminders]);

  const toggleReminders = () => setShowReminders(prev => !prev);

  return (
    <NotificationContext.Provider value={{ 
      reminders, 
      showReminders, 
      setShowReminders, 
      toggleReminders, 
      fetchReminders,
      loading 
    }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotifications must be used within a NotificationProvider");
  }
  return context;
};
