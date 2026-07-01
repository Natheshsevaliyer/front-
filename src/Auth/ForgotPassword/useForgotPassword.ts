import { useState } from "react";
import { message } from "antd";
import { useNavigate } from "react-router-dom";
import { forgotPasswordApi } from "../../Api/authApi";

export const useForgotPassword = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleForgotPassword = async (email: string) => {
    try {
      setLoading(true);
      const res = await forgotPasswordApi(email);
      message.success(res?.message || "Reset link sent to your email");
      navigate("/");

    } catch (error: any) {
      message.error(
        error.response?.data?.message ||
        "Something went wrong. Please try again"
      );
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    handleForgotPassword,
  };
};