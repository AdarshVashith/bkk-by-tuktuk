"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/astryx";
import { useRouter } from "@/i18n/navigation";

type CheckoutResult = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type Order = {
  key: string;
  orderId: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  prefill: { name: string; email: string; contact: string };
};

type Options = Omit<Order, "orderId"> & {
  order_id: string;
  handler: (result: CheckoutResult) => void;
  modal: { ondismiss: () => void };
  theme: { color: string };
};

declare global {
  interface Window {
    Razorpay?: new (options: Options) => {
      open(): void;
      on(event: "payment.failed", callback: () => void): void;
    };
  }
}

let loading: Promise<void> | null = null;

function loadCheckout() {
  if (window.Razorpay) return Promise.resolve();
  if (loading) return loading;
  loading = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    const fail = () => {
      clearTimeout(timeout);
      script.remove();
      loading = null;
      reject(
        new Error(
          "Could not load Razorpay. Check your connection and try again.",
        ),
      );
    };
    const timeout = setTimeout(fail, 15000);
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => {
      if (!window.Razorpay) {
        fail();
        return;
      }
      clearTimeout(timeout);
      resolve();
    };
    script.onerror = fail;
    document.head.appendChild(script);
  });
  return loading;
}

async function post<T = unknown>(path: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = (await response.json()) as {
    error?: { message?: string };
    data: T;
  };
  if (!response.ok) {
    throw new Error(
      result.error?.message ??
        "Payment could not be verified. Check your booking before retrying.",
    );
  }
  return result.data;
}

export async function launchRazorpayCheckout({
  bookingId,
  onStatus,
  onDone,
  onDismiss,
  onSuccess,
}: {
  bookingId: string;
  onStatus: (message: string) => void;
  onDone: () => void;
  onDismiss?: (bookingId: string) => void;
  onSuccess: (bookingId: string) => void;
}) {
  await loadCheckout();
  const order: Order = await post("/api/payments/razorpay/order", {
    bookingId,
  });
  let verifying = false;
  const checkout = new window.Razorpay!({
    ...order,
    order_id: order.orderId,
    theme: { color: "#004c9e" },
    modal: {
      ondismiss: () => {
        if (!verifying) {
          onStatus(
            "Checkout closed. Your reservation is saved — you can retry payment right here.",
          );
          onDismiss?.(bookingId);
          onDone();
        }
      },
    },
    handler: async (result) => {
      verifying = true;
      onStatus("Verifying your payment…");
      try {
        await post("/api/payments/razorpay/verify", {
          bookingId,
          ...result,
        });
        onSuccess(bookingId);
      } catch (error) {
        onStatus(
          error instanceof Error
            ? error.message +
                " Refresh your booking status before trying another payment."
            : "Payment verification is pending. Check your booking status.",
        );
        onDone();
      }
    },
  });
  checkout.on("payment.failed", () => {
    onStatus(
      "Payment failed. You can retry in Razorpay or close checkout and contact our team.",
    );
  });
  checkout.open();
}

export function RazorpayButton({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const lock = useRef(false);

  async function pay() {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setMessage("");
    const release = () => {
      lock.current = false;
      setBusy(false);
    };
    try {
      await launchRazorpayCheckout({
        bookingId,
        onStatus: setMessage,
        onDone: release,
        onSuccess: (id) => {
          router.push(`/booking/confirmation/${id}`);
          router.refresh();
        },
      });
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not open checkout.",
      );
      release();
    }
  }

  return (
    <div className="my-6 space-y-3">
      <Button
        variant="primary"
        label={busy ? "Processing payment…" : "Pay securely with Razorpay"}
        onClick={pay}
        isDisabled={busy}
      />
      <p className="text-xs text-stone-500">
        Payment details are entered securely in Razorpay Checkout.
      </p>
      {message && (
        <p role="status" className="rounded-xl bg-stone-100 p-4 text-sm">
          {message}
        </p>
      )}
      <button
        type="button"
        className="text-sm underline"
        onClick={() => {
          router.push(`/booking/confirmation/${bookingId}`);
          router.refresh();
        }}
      >
        Refresh booking status
      </button>
    </div>
  );
}
