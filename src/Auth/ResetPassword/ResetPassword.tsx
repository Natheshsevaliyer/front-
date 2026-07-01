import { Card, Form, Input, Button, Typography } from "antd";
import { LockOutlined, ArrowLeftOutlined } from "@ant-design/icons";
import { useSearchParams,Link } from "react-router-dom";
import logo from '../../assets/logo.jpg'
import { useResetPassword } from "./useResetPassword";
import './resetpassword.css';

const { Title, Text } = Typography;

export default function ResetPassword() {
   const [searchParams] = useSearchParams();
   const token = searchParams.get("token");

  const { handleResetPassword, loading } = useResetPassword();

  const onFinish = (values: {
    new_password: string;
    confirm_password: string;
  }) => {
    handleResetPassword(
      token,
      values.new_password,
      values.confirm_password
    );
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f5f7fb",
      }}
    >
     
      <Card style={{ width: 380, borderRadius: 16 }}>

   <Link to="/" style={{ color: "#000" }}>
  <ArrowLeftOutlined /> Back to Login
</Link>

  {/* Logo - CENTER */}
  <div style={{ textAlign: "center", margin: "10px 0" }}>
    <img
      src={logo}
      alt="Logo"
      style={{
        width: 80,
        height: 80,
        objectFit: "contain",
        borderRadius: 8,
      }}
    />
  </div>

         <Title level={3} style={{ marginBottom: 4, textAlign: "center" }}>
    Reset Password
  </Title>

  <Text type="secondary" style={{ display: "block", textAlign: "center" }}>
    Enter your new password below
  </Text>
        <Form
          layout="vertical"
          style={{ marginTop: 24 }}
          onFinish={onFinish}
        >
          <Form.Item
            label="New Password"
            name="new_password"
            rules={[
              { required: true, message: "Enter new password" },
              { min: 6, message: "Minimum 6 characters" },
            ]}
          >
            <Input.Password
              size="large"
              prefix={<LockOutlined />}
              placeholder="New password"
            />
          </Form.Item>

          <Form.Item
            label="Confirm Password"
            name="confirm_password"
            dependencies={["new_password"]}
            rules={[
              { required: true, message: "Confirm your password" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (
                    !value ||
                    getFieldValue("new_password") === value
                  ) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error("Passwords do not match")
                  );
                },
              }),
            ]}
          >
            <Input.Password
              size="large"
              prefix={<LockOutlined />}
              placeholder="Confirm password"
            />
          </Form.Item>

          <Button
            htmlType="submit"
            size="large"
            block
            loading={loading}
            className="custom-btn"
          >
            Reset Password
          </Button>
        </Form>
      </Card>
    </div>
  );
}