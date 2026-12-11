"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ApiClientError } from "@/lib/api-client";
import { getBillingDict, useI18n } from "@/lib/i18n";
import {
  createCheckoutSession,
  devCompletePaymentRequest,
  fetchSubscriptionStatus,
} from "../api";

export const SUBSCRIPTION_STATUS_QUERY_KEY = ["subscription-status"] as const;

export function useSubscriptionStatusQuery(refetchInterval?: number | false) {
  return useQuery({
    queryKey: SUBSCRIPTION_STATUS_QUERY_KEY,
    queryFn: fetchSubscriptionStatus,
    refetchInterval: refetchInterval ?? false,
  });
}

export function useCheckoutMutation() {
  const { locale } = useI18n();
  const t = getBillingDict(locale).toasts;

  return useMutation({
    mutationFn: createCheckoutSession,
    onSuccess: (data) => {
      toast.success(t.redirecting);
      window.location.assign(data.checkout_url);
    },
    onError: (error) => {
      const msg = error instanceof ApiClientError ? error.message : t.checkoutError;
      toast.error(msg, { duration: 6000 });
    },
  });
}

export function useDevCompletePaymentMutation() {
  const queryClient = useQueryClient();
  const { locale } = useI18n();
  const t = getBillingDict(locale).toasts;

  return useMutation({
    mutationFn: devCompletePaymentRequest,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: SUBSCRIPTION_STATUS_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ["portfolios"] });
    },
    onError: (error) => {
      const msg = error instanceof ApiClientError ? error.message : t.checkoutError;
      toast.error(msg, { duration: 6000 });
    },
  });
}
