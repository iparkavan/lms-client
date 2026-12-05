"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Info, Loader } from "lucide-react";
import {
  usePaymentInitiate,
  useVerifyPaymentInitiate,
} from "@/hooks/payment-hook";
import {
  PaymentGatewayName,
  CreatePaymentResponse,
} from "@/types/payment-types";
import { RazorpayOptions, RazorpayPaymentSuccess } from "@/types/razorpay";
import { useUserInfoStore } from "@/store/userInfo-store";
import { Button } from "../ui/button";

interface RazorpayButtonProps {
  courseId: string;
  gateway: PaymentGatewayName;
  courseTitle: string;
}

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Payment could not be completed. Please try again.";
}

const RazorpayButton = ({
  courseId,
  gateway,
  courseTitle,
}: RazorpayButtonProps) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useUserInfoStore();
  const { mutateAsync: initiatePayment, isPending: isInitiating } =
    usePaymentInitiate();
  const { mutateAsync: verifyPayment } = useVerifyPaymentInitiate();
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isTestMode, setIsTestMode] = useState(false);
  const checkoutStarted = useRef(false);

  const handlePayment = async () => {
    if (checkoutStarted.current) return;
    if (gateway !== "RAZORPAY") {
      toast.error(`${gateway} checkout is not configured yet.`);
      return;
    }
    if (!window.Razorpay) {
      toast.error(
        "Payment checkout did not load. Refresh the page and try again.",
      );
      return;
    }

    checkoutStarted.current = true;
    try {
      const data = (await initiatePayment({
        courseId,
        gateway,
      })) as CreatePaymentResponse;
      if (data.paymentGatewayData.gateway !== "RAZORPAY") {
        throw new Error(
          "The server returned an unsupported checkout provider.",
        );
      }
      const testMode = data.paymentGatewayData.publicKey.startsWith("rzp_test_");
      setIsTestMode(testMode);
      const customerContact = user?.studentProfile?.phoneNumber;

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
          contact: customerContact || undefined,
        },
        theme: { color: "#6d28d9" },
        modal: {
          ondismiss: () => {
            setIsCheckoutOpen(false);
            checkoutStarted.current = false;
            if (!paymentFailed)
              toast.info("Checkout was closed. No payment was confirmed.");
          },
        },
        handler: async (response: RazorpayPaymentSuccess) => {
          setIsVerifying(true);
          try {
            const result = await verifyPayment({ gateway, response });
            if (!result?.success) {
              throw new Error(
                "Payment verification is still pending. Please check your enrollment before retrying.",
              );
            }
            toast.success(
              "Payment successful. You are enrolled in the course.",
            );
            await queryClient.invalidateQueries({
              queryKey: ["enrollment-status", courseId],
            });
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
        toast.error(
          response.error?.description || "Payment failed. You can try again.",
        );
      });
      if (testMode) {
        toast.info(
          "Razorpay test mode: test UPI IDs work only if Checkout shows a UPI ID/Collect field. A test QR cannot be paid by scanning it; use a test card or netbanking if Checkout only shows the QR.",
          { duration: 8000 },
        );
      }
      checkout.open();
      setIsCheckoutOpen(true);
    } catch (error) {
      checkoutStarted.current = false;
      setIsCheckoutOpen(false);
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div>
      <Button
        onClick={handlePayment}
        className="w-full"
        size="lg"
        disabled={isInitiating || isCheckoutOpen || isVerifying}
      >
        {isInitiating || isVerifying ? (
          <span className="inline-flex items-center gap-2">
            <Loader className="h-4 w-4 animate-spin" aria-hidden="true" />
            {isInitiating ? "Creating secure checkout..." : "Verifying payment..."}
          </span>
        ) : (
          "Buy Now"
        )}
      </Button>
      {isTestMode && (
        <p className="mt-2 flex items-start gap-2 text-xs text-muted-foreground">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            Test mode: do not scan this QR with a real UPI app. If Checkout offers
            a UPI ID/Collect field, use{" "}
            <code className="font-medium text-foreground">success@razorpay</code>{" "}
            to simulate success or{" "}
            <code className="font-medium text-foreground">failure@razorpay</code>{" "}
            to simulate failure. If it only shows a QR, test with a card or
            netbanking option instead.
          </span>
        </p>
      )}
    </div>
  );
};

export default RazorpayButton;
