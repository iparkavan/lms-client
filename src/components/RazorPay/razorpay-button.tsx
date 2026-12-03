"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { usePaymentInitiate, useVerifyPaymentInitiate } from "@/hooks/payment-hook";
import { PaymentGatewayName, CreatePaymentResponse } from "@/types/payment-types";
import { RazorpayOptions, RazorpayPaymentSuccess } from "@/types/razorpay";
import { useUserInfoStore } from "@/store/userInfo-store";
import { Button } from "../ui/button";

interface RazorpayButtonProps {
  courseId: string;
  gateway: PaymentGatewayName;
  courseTitle: string;
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Payment could not be completed. Please try again.";
}

const RazorpayButton = ({ courseId, gateway, courseTitle }: RazorpayButtonProps) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useUserInfoStore();
  const { mutateAsync: initiatePayment, isPending: isInitiating } = usePaymentInitiate();
  const { mutateAsync: verifyPayment } = useVerifyPaymentInitiate();
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const checkoutStarted = useRef(false);

  const handlePayment = async () => {
    if (checkoutStarted.current) return;
    if (gateway !== "RAZORPAY") {
      toast.error(`${gateway} checkout is not configured yet.`);
      return;
    }
    if (!window.Razorpay) {
      toast.error("Payment checkout did not load. Refresh the page and try again.");
      return;
    }

    checkoutStarted.current = true;
    try {
      const data = (await initiatePayment({ courseId, gateway })) as CreatePaymentResponse;
      if (data.paymentGatewayData.gateway !== "RAZORPAY") {
        throw new Error("The server returned an unsupported checkout provider.");
      }

      let paymentFailed = false;
      const options: RazorpayOptions = {
        key: data.paymentGatewayData.publicKey,
        amount: data.paymentGatewayData.amount,
        currency: data.paymentGatewayData.currency,
        name: "Learnify",
        description: `Purchase course: ${courseTitle}`,
        order_id: data.paymentGatewayData.id,
        prefill: {
          name: user?.name || undefined,
          email: user?.email || undefined,
        },
        theme: { color: "#6d28d9" },
        modal: {
          ondismiss: () => {
            setIsCheckoutOpen(false);
            checkoutStarted.current = false;
            if (!paymentFailed) toast.info("Checkout was closed. No payment was confirmed.");
          },
        },
        handler: async (response: RazorpayPaymentSuccess) => {
          setIsVerifying(true);
          try {
            const result = await verifyPayment({ gateway, response });
            if (!result?.success) {
              throw new Error("Payment verification is still pending. Please check your enrollment before retrying.");
            }
            toast.success("Payment successful. You are enrolled in the course.");
            await queryClient.invalidateQueries({ queryKey: ["enrollment-status", courseId] });
            router.refresh();
          } catch (error) {
            toast.error(getErrorMessage(error));
          } finally {
            setIsVerifying(false);
            setIsCheckoutOpen(false);
            checkoutStarted.current = false;
          }
        },
      };

      const checkout = new window.Razorpay(options);
      checkout.on("payment.failed", (response) => {
        paymentFailed = true;
        setIsCheckoutOpen(false);
        checkoutStarted.current = false;
        toast.error(response.error?.description || "Payment failed. You can try again.");
      });
      checkout.open();
      setIsCheckoutOpen(true);
    } catch (error) {
      checkoutStarted.current = false;
      setIsCheckoutOpen(false);
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <Button
      onClick={handlePayment}
      className="w-full"
      size="lg"
      disabled={isInitiating || isCheckoutOpen || isVerifying}
    >
      {isInitiating ? "Creating secure checkout…" : isVerifying ? "Verifying payment…" : "Buy Now"}
    </Button>
  );
};

export default RazorpayButton;
