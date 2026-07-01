import { useState } from "react";
import { message } from "antd";
import { useNavigate } from "react-router-dom";
import { loginApi, fetchCurrentUserApi } from "../../Api/authApi";

export const useLogin = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

const handleLogin = async (email: string, password: string) => {
  setLoading(true);
  try {
    // Perform login; backend sets HttpOnly cookies
    await loginApi(email, password);

    // Now fetch user profile from backend (reads HttpOnly cookie)
    try {
      const meRes = await fetchCurrentUserApi();
      const me = meRes?.data ?? null;
      if (me) {
        const userToStore = {
          userId: me.id ?? null,
          username: me.username ?? "",
          email: me.email ?? "",
          role: me.role ?? null,
          displayName: me.display_name ?? me.displayName ?? me.username ?? "",
          profileImage: me.profile_image ?? me.profileImage ?? null,
        };
        try {
          localStorage.setItem("user", JSON.stringify(userToStore));
        } catch {}
      }
    } catch (err) {
      // If /auth/me fails, don't store user but still allow navigation
      console.warn("Failed to fetch current user after login", err);
    }

    message.success("Login successful!");
    navigate("/dashboard");
  } catch (error: any) {
    // ... error handling remains same
  } finally {
    setLoading(false);
  }
};
  return {
    loading,
    handleLogin,
  };
};