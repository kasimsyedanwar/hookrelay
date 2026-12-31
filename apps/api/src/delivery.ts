export type PaymentEvent = {
  type: "payment.succeeded";
  data: {
    orderId: string;
    amount: number;
    currency: string;
  };
};

export type DeliveryResult =
  | { kind: "delivered"; status: number }
  | { kind: "refused"; status: number }
  | { kind: "no-answer"; reason: string };

export async function sendEvent(
  url: string,
  event: PaymentEvent,
): Promise<DeliveryResult> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(event),
    });

    if (response.ok) {
      return { kind: "delivered", status: response.status };
    }

    return { kind: "refused", status: response.status };
  } catch (error) {
    return { kind: "no-answer", reason: findReason(error) };
  }
}

function findReason(error: unknown): string {
  if (error instanceof Error && error.cause instanceof Error) {
    return error.cause.message;
  }

  return "unknown";
}