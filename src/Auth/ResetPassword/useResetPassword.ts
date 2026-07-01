import { useState } from "react";
import { message } from "antd";
import { useNavigate } from "react-router-dom";
import { resetPasswordApi } from "../../Api/authApi";

export const useResetPassword = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleResetPassword = async (
    token: string | null,
    new_password: string,
    confirm_password: string
  ) => {
    if (!token) {
      message.error("Invalid or expired reset link");
      return;
    }

    try {
      setLoading(true);

      const res = await resetPasswordApi({
        token,
        new_password,
        confirm_password,
      });

      message.success(
        res?.message || "Password reset successful"
      );

      navigate("/");
    } catch (error: any) {
      message.error(
        error.response?.data?.message ||
          "Failed to reset password"
      );
    } finally {
      setLoading(false);
    }
  };

  return { handleResetPassword, loading };
};