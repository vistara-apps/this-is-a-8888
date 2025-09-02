import { useContext } from "react";
import { PaymentContext } from "../contexts/PaymentContext";

export function usePaymentContext() {
  return useContext(PaymentContext);
}
