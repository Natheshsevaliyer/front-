import { Form, message } from "antd";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { ChangePasswordPayload, UserResponse } from "../../Api/authApi";
import { fetchCurrentUserApi, changePasswordApi } from "../../Api/authApi";

type User = {
  name: string;
  email: string;
  createdAt: string;
  updatedAt?: string;
};

export function useProfile() {
  const [form] = Form.useForm();
  const queryClient = useQueryClient();
  const {
    data: user,
    isLoading,
    isError,
  } = useQuery<User>({
    queryKey: ["currentUser"],
    queryFn: async () => {
      const data: UserResponse = await fetchCurrentUserApi();

      return {
        name: data.data?.username ?? "Unknown",
        email: data.data?.email ?? "unknown@example.com",
        createdAt: data.data?.created_at || "",
        updatedAt: data.data?.updated_at || "",
      };
    },
    staleTime: 1000 * 20, // 20 seconds
    retry: 1,
  });

  const { mutate: changePassword, isPending } = useMutation({
    mutationFn: (values: ChangePasswordPayload) =>
      changePasswordApi(values),

    onSuccess: (res) => {
      if (res?.success) {
        message.success(res.message);
        form.resetFields();
        queryClient.invalidateQueries({ queryKey: ["currentUser"] });
      } else {
        message.error(res?.message || "Password update failed");
      }
    },

   onError: (error: any) => {
  const backendMsg =
    error?.response?.data?.error || 
    error?.response?.data?.detail ||
    error?.response?.data?.message ||
    "Something went wrong";

  const normalizedMsg = backendMsg.toLowerCase();

  if (normalizedMsg.includes("current password")) {
    form.setFields([
      {
        name: "old_password",
        errors: [backendMsg],
      },
    ]);
    return;
  }

  message.error(backendMsg);
},
  });

  const formatDate = (date?: string) => {
    if (!date) return "Pending";
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };
  const clearPassword = () => {
  form.resetFields([
    "old_password",
    "new_password",
    "confirm_password",
  ]);
};
  return {
    user,
    isLoading,
    isError,
    form,
    formatDate,
    changePassword,
    isUpdating: isPending,
    clearPassword
  };
}