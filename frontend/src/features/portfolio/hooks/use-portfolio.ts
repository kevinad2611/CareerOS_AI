"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { SUBSCRIPTION_STATUS_QUERY_KEY } from "@/features/subscription/hooks/use-subscription";
import { ApiClientError } from "@/lib/api-client";
import { getPortfolioDict, useI18n } from "@/lib/i18n";
import { fetchUserPortfolios, generatePortfolioRequest } from "../api";

export const PORTFOLIOS_QUERY_KEY = ["portfolios"] as const;

export function usePortfoliosQuery() {
  return useQuery({
    queryKey: PORTFOLIOS_QUERY_KEY,
    queryFn: fetchUserPortfolios,
  });
}

export function useGeneratePortfolioMutation() {
  const queryClient = useQueryClient();
  const { locale } = useI18n();
  const t = getPortfolioDict(locale);

  return useMutation({
    mutationFn: generatePortfolioRequest,
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: PORTFOLIOS_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: SUBSCRIPTION_STATUS_QUERY_KEY });
      toast.success(t.publishedToast(data.slug));
    },
    onError: (error) => {
      if (error instanceof ApiClientError && error.status === 402) return;
      const msg = error instanceof ApiClientError ? error.message : t.generateError;
      toast.error(msg, { duration: 6000 });
    },
  });
}
