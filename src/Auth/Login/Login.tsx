import { Form, Input, Button, Checkbox, Card, Typography } from "antd";
import { useLogin } from "../../Auth/Login/useLogin";
import "./login.css";
import LOGO_URL from "../../assets/logo.jpg";

const { Title, Text } = Typography;
const BG1_URL =
  "https://cdn.builder.io/api/v1/image/assets%2F43e17a9a46794b9cbfb39991f34edb77%2Fbf6f1c904c7943a9bd0922fac018fb15?format=webp&width=800&height=1200";

export default function LoginPageAntD() {
  const { loading, handleLogin } = useLogin();

  const onFinish = (values: any) => {
    handleLogin(values.email, values.password);
  };

  return (
    <div className="login-container">
      {/* Left Side - Background Image */}
      <div className="login-left">
        <img
          src={BG1_URL}
          alt="Background"
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to right, rgba(0,0,0,0.5), transparent)",
          }}
        />
      </div>

      {/* Right Side - Login Form */}
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
        }}
      >
        <div style={{ width: "100%", maxWidth: 400 }}>
          {/* Logo */}
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <img
              src={LOGO_URL}
              alt="EMID Logo"
              style={{ height: 80, objectFit: "contain" }}
            />
          </div>

          {/* Header */}
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <Title level={2} style={{ marginBottom: 8 }}>
              Welcome
            </Title>
            <Text type="secondary">
              Enterprise Management & Integration Dashboard
            </Text>
          </div>

          {/* Form */}
          <Card
            style={{
              borderRadius: 16,
              // padding: "32px 0px",
              border: "none", // 👈 removes the border
              // boxShadow: "0 4px 12px rgba(0,0,0,0.05)", // optional: subtle shadow for depth
            }}
          >
            <Form
              layout="vertical"
              onFinish={onFinish}
              initialValues={{ remember: true }}
            >
              <Form.Item
                label="Email Address"
                name="email"
                rules={[
                  { required: true, message: "Please enter your email" },
                  { type: "email", message: "Invalid email address" },
                ]}
              >
                <Input size="large" placeholder="admin@emid.com" />
              </Form.Item>

              <Form.Item
                label="Password"
                name="password"
                rules={[
                  { required: true, message: "Please enter your password" },
                  { min: 6, message: "Password must be at least 6 characters" },
                ]}
              >
                <Input.Password size="large" placeholder="••••••••" />
              </Form.Item>

              <Form.Item>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Form.Item
                    name="remember"
                    valuePropName="checked"
                    rules={[
                      {
                        validator: (_, value) =>
                          value
                            ? Promise.resolve()
                            : Promise.reject(new Error("Please check the box")),
                      },
                    ]}
                  >
                    <Checkbox>Remember me</Checkbox>
                  </Form.Item>
                  <a
                    href="/forget-password"
                    style={{ textDecoration: "underline" }}
                  >
                    Forgot password?
                  </a>
                </div>
              </Form.Item>

              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  block
                  loading={loading}
                  style={{
                    borderRadius: 8,
                    fontWeight: "600",
                    background:
                      "linear-gradient(100deg, #000000fa, #3b3b3b, #4c4b4ba7)",
                    border: "none",
                  }}
                >
                  Sign In
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </div>
      </div>
    </div>
  );
}
