import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { logoutApi } from "../../Api/authApi";
import { fetchCurrentUserApi } from "../../Api/authApi";
import { message } from "antd";

interface User {
  name: string;
  email: string;
}

export const useDashboardLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [user, setUser] = useState<User | null>(null);

  const navigate = useNavigate();
  const location = useLocation();
  const [activeKey, setActiveKey] = useState(location.pathname);

  // Window resize detect
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Attempt to load current user from backend (HttpOnly cookie flow), fallback to localStorage
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetchCurrentUserApi();
        const me = res?.data?.user ?? res?.data ?? null;
        if (me && mounted) {
          const name = me.username ?? me.name ?? "";
          const email = me.email ?? "";
          setUser({ name, email });
          try {
            localStorage.setItem("user", JSON.stringify(me));
          } catch {}
          return;
        }
      } catch (e) {
        // ignore and fallback to localStorage
      }

      const storedUser = localStorage.getItem("user");
      if (storedUser && mounted) {
        try {
          const parsedUser = JSON.parse(storedUser);
          setUser({ name: parsedUser.username ?? parsedUser.name ?? "", email: parsedUser.email ?? "" });
        } catch {}
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const menuItems = [
    { key: "/dashboard", label: "Dashboard" },
    { key: "/fetch-orders", label: "Fetch Orders" },
    { key: "/generate-label", label: "Generate Label" },
    { key: "/update-tracking", label: "Update Tracking" },
    { key: "/update-shipment", label: "Update Shipment" },
  ];

  const bottomMenuItems = [
    { key: "/profile", label: "Profile" },
    { key: "/", label: "Logout" },
  ];

  // Menu click handler
  const handleMenuClick = async (key: string) => {
    if (key === "/") {
        try {
          const res = await logoutApi();
          message.success(res.data.message || "Logged out successfully");
          localStorage.removeItem("token");
          localStorage.removeItem("refreshToken");
          localStorage.removeItem("user");
          setUser(null);
          setTimeout(() => navigate("/", { replace: true }), 800);
        } catch (error: any) {
        message.error("Logout failed");
        console.error(error);
      }
    } else {
      setActiveKey(key);
      navigate(key);
    }
  };

  return {
    collapsed,
    setCollapsed,
    isMobile,
    user,
    activeKey,
    setActiveKey,
    menuItems,
    bottomMenuItems,
    handleMenuClick,
  };
};