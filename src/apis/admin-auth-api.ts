import axiosClient from "@/utils/axios-client";

export interface AdminLoginPayload {
  email: string;
  password: string;
}

export interface AdminLoginResponse {
  success: boolean;
  message: string;
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: "ADMIN";
  };
}

export const adminLogin = async (payload: AdminLoginPayload) => {
  const response = await axiosClient.post<AdminLoginResponse>(
    "/admin/auth/login",
    payload,
  );
  return response.data;
};
