"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { ApiClientError } from "@/lib/api-client";
import { createCheckoutSession, fetchSubscriptionStatus } from "../api";

export const SUBSCRIPTION_STATUS_QUERY_KEY = ["subscription-status"] as const;

export function useSubscriptionStatusQuery(refetchInterval?: number | false) {
  return useQuery({
    queryKey: SUBSCRIPTION_STATUS_QUERY_KEY,
    queryFn: fetchSubscriptionStatus,
    refetchInterval: refetchInterval ?? false,
  });
}

export function useCheckoutMutation() {
  return useMutation({
    mutationFn: createCheckoutSession,
    onSuccess: (data) => {
      toast.success("Đang chuyển hướng tới cổng thanh toán...");
      window.location.assign(data.checkout_url);
    },
    onError: (error) => {
      const msg =
        error instanceof ApiClientError
          ? error.message
          : "Không thể khởi tạo phiên thanh toán.";
      toast.error(msg, { duration: 6000 });
    },
  });
}
