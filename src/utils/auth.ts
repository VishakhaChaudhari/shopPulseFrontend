import { User } from "../types/types";

export const authTokenKey = "shoppulse_token";

type TokenPayload = {
  _id: string;
  name: string;
  email: string;
  role: string;
};

export const getStoredToken = () => localStorage.getItem(authTokenKey);

export const storeToken = (token: string) => {
  localStorage.setItem(authTokenKey, token);
};

export const clearStoredToken = () => {
  localStorage.removeItem(authTokenKey);
};

export const getAuthHeader = () => {
  const token = getStoredToken();

  return token ? `Bearer ${token}` : "";
};

export const decodeUserFromToken = (token: string): User | null => {
  try {
    const payload = token.split(".")[1];

    if (!payload) return null;

    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const paddedBase64 = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "="
    );
    const parsedPayload = JSON.parse(atob(paddedBase64)) as TokenPayload;

    return {
      _id: parsedPayload._id,
      name: parsedPayload.name,
      email: parsedPayload.email,
      role: parsedPayload.role,
      photo: "",
      gender: "",
      dob: "",
    };
  } catch {
    return null;
  }
};
