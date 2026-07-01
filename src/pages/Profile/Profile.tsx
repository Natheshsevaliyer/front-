import {Card,Button,Input,Typography, Avatar,Space,Divider,Row,Form} from "antd";
import {  SaveOutlined,LogoutOutlined } from "@ant-design/icons";
import DashboardLayout from "../../components/DashboardLayout/DashboardLayout";
import { useProfile } from "./useProfile";

const { Title, Text } = Typography;
const isMobile = window.innerWidth < 768;

export default function Profile() {
 const {
    isLoading,
    user,
    form,
    formatDate,
    changePassword,
    clearPassword,
    isUpdating,
  } = useProfile();

if (isLoading || !user) {
  return (
    <DashboardLayout>
      <Text>Loading user...</Text>
    </DashboardLayout>
  );
}

  return (
    <DashboardLayout>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <div style={{ maxWidth: 720, width: "100%", padding: "0 16px" }}>
          {/* Header */}
          <Space orientation="vertical" size={4}>
            <Title level={2} style={{ fontSize: "30px", fontWeight: "800" }}>
              Profile Settings
            </Title>
            <Text type="secondary">
              Manage your account information and security
            </Text>
          </Space>
          {/* Profile Info */}
          <Card style={{ marginTop: 32 }}>
            {isMobile && (
  <Button
    danger
    icon={<LogoutOutlined />}
    onClick={() => {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
      window.location.href = "/";
    }}
    style={{ marginTop: 20 ,right: 20, position: "absolute" }}
  >
    Logout
  </Button>
)}
            <Row justify="space-between" align="middle">
              <Title level={4} style={{ margin: 0 }}>
                Profile Information
              </Title>
            </Row>
              <Space size={24} style={{ marginTop: 24 }}>
                <Avatar
                  size={96}
                  style={{
                    background:
                      "linear-gradient(100deg, #000000fa, #3b3b3b, #4c4b4ba7)",
                    fontSize: 36,
                    fontWeight: 700,
                  }}
                >
                  {user.name.charAt(0)}
                </Avatar>
                <Space orientation="vertical" size={2}>
                  <Text type="secondary">Full Name</Text>
                  <Title level={3} style={{ margin: 0 }}>
                    {user.name}
                  </Title>
                  <Text type="secondary">Email: {user.email}</Text>
                </Space>
              </Space>
             
         
          </Card>
          {/* Change Password */}
          <Card style={{ marginTop: 32 }}>
            <Title level={4}>Change Password</Title>

            <Form form={form} layout="vertical" onFinish={changePassword}>
              {/* Current Password */}
              <Form.Item
                label="Current Password"
                name="old_password"
                rules={[
                  { required: true, message: "Current password is required" },
                ]}
              >
                <Input.Password />
              </Form.Item>
              {/* New Password */}
              <Form.Item
                label="New Password"
                name="new_password"
                rules={[
                  { required: true, message: "New password is required" },
                  { min: 6, message: "Password must be at least 6 characters" },
                ]}
              >
                <Input.Password />
              </Form.Item>
              {/* Confirm Password */}
              <Form.Item
                label="Confirm New Password"
                name="confirm_password"
                dependencies={["new_password"]}
                rules={[
                  { required: true, message: "Please confirm your password" },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue("new_password") === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject(
                        new Error("Passwords do not match"),
                      );
                    },
                  }),
                ]}
              >
                <Input.Password />
              </Form.Item>
              <Divider />
              <Space>
                <Button
                  htmlType="submit"
                  loading={isUpdating}
                  disabled={isUpdating}
                  icon={<SaveOutlined />}
                  style={{
                    background:
                      "linear-gradient(100deg, #000000fa, #3b3b3b, #4c4b4ba7)",
                    color: "white",
                    padding: "20px",
                    borderRadius: "10px",
                  }}
                >
                  Update Password
                </Button>
                <Button
                  style={{ padding: "20px", borderRadius: "10px" }}
                  onClick={clearPassword}
                >
                  Clear
                </Button>
              </Space>
            </Form>
          </Card>
          {/* Account Info */}
          <Card style={{ marginTop: 32 }}>
            <Title level={4}>Account Information</Title>
            <Space orientation="vertical" size={12} style={{ width: "100%" }}>
              <Row justify="space-between" style={infoRow}>
                <Text strong>Member Since</Text>
                <Text>{formatDate(user.createdAt)}</Text>
              </Row>
               <Row justify="space-between" style={infoRow}>
                <Text strong>Update AT</Text>
                <Text>{formatDate(user.updatedAt)}</Text>
              </Row>
            </Space>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
const infoRow = {
  background: "#fafafa",
  padding: 16,
  borderRadius: 8,
};
