export interface OrderResponse {
  id: string;
  userId: string;
  courseId: string;
  amount: number;
  currency: string;
  status: "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";

  razorpayOrderId: string | null;
  paymentId: string | null;
  refundId: string | null;

  createdAt: string;
  updatedAt: string;
}

export interface PaymentGatewayData {
  gateway: PaymentGatewayName;
  id: string;
  /** Minor currency units (paise for INR). */
  amount: number;
  currency: string;
  publicKey: string;
}

export type PaymentGatewayName = "RAZORPAY" | "STRIPE" | "PAYPAL";

export interface PaymentVerificationRequest {
  gateway: PaymentGatewayName;
  response: unknown;
}

export interface CreatePaymentResponse {
  order: OrderResponse;
  paymentGatewayData: PaymentGatewayData;
}
