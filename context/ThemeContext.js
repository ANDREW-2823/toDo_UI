"use client";
import React, { createContext, useContext, useState, useEffect } from "react";
import { authService } from "@/lib/authService";

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState("dark"); // Default to dark

  useEffect(() => {
    // Fetch user theme on load
    authService.getMe().then(user => {
      if (user?.theme) {
        setTheme(user.theme);
      }
    }).catch(() => {});
  }, []);

  const toggleTheme = async (newTheme) => {
    setTheme(newTheme);
    try {
      await authService.updateMe({ theme: newTheme });
    } catch (error) {
      console.error("Failed to sync theme to backend");
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      <div className={theme === "dark" ? "dark" : "light"}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
