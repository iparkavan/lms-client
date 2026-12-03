import { PaymentGatewayName, PaymentVerificationRequest } from "@/types/payment-types";
import axiosClient from "@/utils/axios-client";

export const initiatePaymentMutationFn = async (data: {
  courseId: string;
  gateway: PaymentGatewayName;
}) => {
  const res = await axiosClient.post(`/payment/initiate`, data);
  return res.data;
};

export const verifyPaymentMutationFn = async (data: PaymentVerificationRequest) => {
  const res = await axiosClient.post(`/payment/verify`, data);
  return res.data;
};
