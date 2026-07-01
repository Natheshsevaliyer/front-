import { Card, Form, Input, Button, Typography } from "antd";
import { MailOutlined, ArrowLeftOutlined } from "@ant-design/icons";
import { Link } from "react-router-dom";
import { useForgotPassword } from "./useForgotPassword";
import logo from "../../assets/logo.jpg";

const { Title, Text } = Typography;

export default function ForgotPassword() {
  const { loading, handleForgotPassword } = useForgotPassword();

  const onFinish = (values: { email: string }) => {
    handleForgotPassword(values.email);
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

        <div style={{ textAlign: "center", margin: "10px 0" }}>
          <img
            src={logo}
            alt="Logo"
            style={{
              width: 120,
              height: 100,
              objectFit: "contain",
              borderRadius: 8,
            }}
          />
        </div>

        <Title level={3} style={{ marginBottom: 4, textAlign: "center" }}>
          Forgot Password
        </Title>
        <Text
          type="secondary"
          style={{ display: "block", textAlign: "center" }}
        >
          Enter your email and we’ll send a reset link
        </Text>

        <Form layout="vertical" style={{ marginTop: 24 }} onFinish={onFinish}>
          <Form.Item
            label="Email Address"
            name="email"
            rules={[
              { required: true, message: "Please enter your email" },
              { type: "email", message: "Enter a valid email" },
            ]}
          >
            <Input
              size="large"
              prefix={<MailOutlined />}
              placeholder="example@mail.com"
            />
          </Form.Item>

          <Button
            className="custom-btn"
            htmlType="submit"
            size="large"
            block
            loading={loading}
          >
            Send Reset Link
          </Button>
        </Form>
      </Card>
    </div>
  );
}
