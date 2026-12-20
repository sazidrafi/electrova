const TOKEN_KEY = "token";
const USER_KEY = "user";

// same tab e navbar ke janano, browser nijer tab e eta fire kore na
// const notify = () => window.dispatchEvent(new Event("storage"));

export const saveAuth = (token, user) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  console.log("Token saved successfully ", token);
  // notify();
};

export const getToken = () => {
  const sendToken = localStorage.getItem(TOKEN_KEY);
  return sendToken;
};

export const getUser = () => {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
};

export const clearAuth = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  // notify();
};
