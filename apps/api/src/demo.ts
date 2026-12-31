import { sendEvent } from "./delivery.ts";
import type { DeliveryResult, PaymentEvent } from "./delivery.ts";

const receiverUrl = "http://127.0.0.1:4100/hooks";

const event: PaymentEvent = {
  type: "payment.succeeded",
  data: {
    orderId: "O-104",
    amount: 49900,
    currency: "INR",
  },
};

function describe(result: DeliveryResult): string {
  switch (result.kind) {
    case "delivered":
      return `DELIVERED: the receiver answered ${result.status}`;
    case "refused":
      return `REFUSED: the receiver answered ${result.status}`;
    case "no-answer":
      return `NO ANSWER: ${result.reason}`;
  }
}

console.log("sending", event.type, "for order", event.data.orderId);

const result = await sendEvent(receiverUrl, event);
console.log(describe(result));