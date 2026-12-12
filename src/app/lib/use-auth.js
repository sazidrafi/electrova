"use client";
import { useMemo, useSyncExternalStore } from "react";

// other tab e login/logout hole React ke janay
const subscribe = (callback) => {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
};

// browser e localStorage theke user string pore, token na thakle null
const getSnapshot = () => {
  return localStorage.getItem("token") ? localStorage.getItem("user") : null;
};

// server render ar hydration er shomoy undefined = loading
const getServerSnapshot = () => undefined;

export const useAuth = () => {
  const savedUser = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const isPending = savedUser === undefined;

  const user = useMemo(() => {
    try {
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  }, [savedUser]);

  return { user, isPending };
};