import { useState,useEffect } from "react";
import type { ReactNode } from "react";
import { Layout, Menu, Avatar, Button,message } from "antd";
import {
  DashboardOutlined,
  TagsOutlined,
  TruckOutlined ,
  LogoutOutlined,
  UserOutlined,
  LeftOutlined,
  RightOutlined,
  InboxOutlined,
  OrderedListOutlined
} from "@ant-design/icons";
import { useNavigate, useLocation } from "react-router-dom";
import logo from "../../assets/logo.jpg"
import './DashboardLayout.css'
import { logoutApi } from "../../Api/authApi";

const { Header, Sider, Content } = Layout;

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

const [user, setUser] = useState<{
  name: string;
  email: string;
} | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const [activeKey, setActiveKey] = useState(location.pathname);


  useEffect(() => {
  const handleResize = () => {
    setIsMobile(window.innerWidth < 768);
  };

  window.addEventListener("resize", handleResize);
  return () => window.removeEventListener("resize", handleResize);
}, []);

useEffect(() => {
  const storedUser = localStorage.getItem("user");

  if (storedUser) {
    const parsedUser = JSON.parse(storedUser);

    setUser({
      name: parsedUser.username,
      email: parsedUser.email,
    });
  }
}, []);

  const menuItems = [
    {
      key: "/dashboard",
      icon: <DashboardOutlined />,
      label: "Dashboard",
    },
    { key: "/fetch-orders", 
      icon: <OrderedListOutlined />,
      label: "Fetch Orders" },
    {
      key: "/generate-label",
      icon: <TagsOutlined />,
      label: "Generate Label",
    },
    {
      key: "/update-tracking",
      icon: <TruckOutlined />,
      label: "Update Tracking",
    },
     {
      key: "/update-shipment",
      icon: <InboxOutlined />,
      label: "Update Shipment",
    },
  ];

  const bottomMenuItems = [
    {
      key: "/profile",
      icon: <UserOutlined />,
      label: "Profile",
    },
    {
      key: "/",
      icon: <LogoutOutlined />,
      label: "Logout",
    },
  ];

const handleMenuClick = async (key: string) => {
  if (key === "/") {
    try {
      // The browser sends the HttpOnly cookies automatically
      // The backend clears them upon this call
      await logoutApi();
      
      // Only clean up the UI-related user display info
      localStorage.removeItem("user"); 
      
      message.success("Logged out successfully");
      navigate("/", { replace: true });
    } catch (error: any) {
      message.error("Logout failed");
      console.error("Logout error:", error);
      
      // Force cleanup and redirect even if API fails
      localStorage.removeItem("user");
      navigate("/");
    }
  } else {
    setActiveKey(key);
    navigate(key);
  }
};

  return (
    <Layout style={{ height: "100vh" }}>
      {/* SIDEBAR */}
      {!isMobile && (
      <Sider
        width={270}
        collapsedWidth={80}
        collapsed={collapsed}
        trigger={null}
        style={{
          background: "#fff",
          borderRight: "1px solid #eee",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* LOGO */}
        <div
          style={{
            height: 80,
            display: "flex",
            alignItems: "center",
            gap: 12,
            paddingLeft: collapsed ? 0 : 16,
            justifyContent: collapsed ? "center" : "flex-start",
            fontSize: 20,
            fontWeight: 700,
          }}
        >
          <img src={logo} className="logo-img" />
          
        </div>

        {/* USER AVATAR */}
        {!collapsed && (
        <div
          style={{
            padding: "12px 16px",
            display: "flex",
            justifyContent: collapsed ? "center" : "flex-start",
            
          }}
        >
{/* USER AVATAR + NAME */}
     <div
        style={{
          display: "flex",
          alignItems: "center",
           justifyContent: "center",   // 👈 horizontal center
           gap: 12,
           background:'#cfcccc16',
           borderRadius: 10,
          padding: 8,
         textAlign: "center"       
        }}
   >
  {/* Gradient background wrapper */}
  <div
    style={{
      padding: 3,
      borderRadius: "50%",
      background:
        "linear-gradient(100deg, #000000fa, #3b3b3b, #4c4b4ba7)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      
    }}
  >
  {user && (
  <Avatar
    size={40}
    style={{
      background: "transparent",
      color: "#fff",
      fontWeight: 600,
    }}
  >
    {user?.name?.charAt(0) ?? "U"}
  </Avatar>
)}
  </div>

 {!collapsed && user && (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "flex-start",
      lineHeight: 1.2,
      maxWidth:150,
       wordBreak: "break-word",
    }}
  >
    <div style={{ fontSize: 14, fontWeight: 600 }}>
      {user.name}
    </div>
    <div style={{ fontSize: 12, color: "#888" }}>
      {user.email}
    </div>
  </div>
)}
</div>
        </div>
)}
        {/* MAIN MENU */}
        <Menu
          mode="inline"
          selectedKeys={[activeKey]}
          items={menuItems}
          onClick={({ key }) => handleMenuClick(key)}
            style={
    collapsed
      ? undefined
      : { borderTop: "1px solid #eee" }
  }
        />
        

        {/* BOTTOM MENU */}
        <Menu
          mode="inline"
          selectedKeys={[activeKey]}
          items={bottomMenuItems}
          onClick={({ key }) => handleMenuClick(key)}
          style={{ marginTop: "20px", borderTop: "1px solid #eee" }}
        />
      </Sider>
      )}

      {/* RIGHT SIDE */}
      <Layout>
        {/* HEADER */}
        {!isMobile && (
        <Header
          style={{
            height: 80,
            background: "#fff",
            padding: "0 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #eee",
          }}
        >
          <Button
            type="text"
            icon={collapsed ? <RightOutlined /> : <LeftOutlined />}
            onClick={() => setCollapsed(!collapsed)}
          />

          {user && (
  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
    <div style={{ textAlign: "right", lineHeight: 1.2 }}>
      <div style={{ fontSize: 14, fontWeight: 600 }}>
        {user.name}
      </div>
      <div style={{ fontSize: 12, color: "#666" }}>
        {user.email}
      </div>
    </div>

    <div
      onClick={() => navigate("/profile")}
      style={{
        padding: 3,
        borderRadius: "50%",
        background:
          "linear-gradient(100deg, #000000fa, #3b3b3b, #4c4b4ba7)",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
      }}
    >
      <Avatar
        size={40}
        style={{
          background: "transparent",
          color: "#fff",
          fontWeight: 600,
        }}
      >
       {user?.name?.charAt(0) ?? "U"}
      </Avatar>
    </div>
  </div>
)}
        </Header>
        )}

        {/* PAGE CONTENT */}
       <Content
  style={{
    padding: 16,
    background: "#f7f8fc",
    height: isMobile ? "100vh" : "calc(100vh - 80px)",
    overflowY: "auto",
    paddingBottom: isMobile ? 80 : 24,
  }}
>
          {children}
        </Content>
      </Layout>
      {/* MOBILE BOTTOM NAV */}
{/* MOBILE BOTTOM NAV */}
{isMobile && (
  <div
    style={{
      position: "fixed",
      bottom: 0,
      left: 0,
      right: 0,
      height: 65,
      background: "#fff",
      borderTop: "1px solid #eee",
      display: "flex",
      justifyContent: "space-around",
      alignItems: "center",
      zIndex: 1000,
    }}
  >
    {[
      { path: "/dashboard", icon: <DashboardOutlined /> },
      { path: "/generate-label", icon: <TagsOutlined /> },
      { path: "/fetch-orders", icon: <OrderedListOutlined />, label: "Fetch Orders" },
      { path: "/update-tracking", icon: <TruckOutlined /> },
      { path: "/update-shipment", icon: <InboxOutlined /> },
      { path: "/profile", icon: <UserOutlined /> },
    ].map((item) => {
      const isActive = activeKey === item.path;

      return (
        <div
          key={item.path}
          onClick={() => navigate(item.path)}
          style={{
            padding: "8px 16px",
            borderRadius: 25,
            background: isActive
              ? "linear-gradient(100deg,#000000fa,#3b3b3b,#4c4b4ba7)"
              : "transparent",
            transition: "all 0.3s ease",
            cursor: "pointer",
          }}
        >
          <span
            style={{
              fontSize: 22,
              color: isActive ? "#fff" : "#666",
              display: "flex",
            }}
          >
            {item.icon}
          </span>
        </div>
      );
    })}
  </div>
)}
    </Layout>
  );
}
