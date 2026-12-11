"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { SUBSCRIPTION_STATUS_QUERY_KEY } from "@/features/subscription/hooks/use-subscription";
import { ApiClientError } from "@/lib/api-client";
import { getPortfolioDict, useI18n } from "@/lib/i18n";
import {
  fetchUserPortfolios,
  generatePortfolioRequest,
  updateCustomDomainRequest,
} from "../api";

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

export function useUpdateCustomDomainMutation() {
  const queryClient = useQueryClient();
  const { locale } = useI18n();
  const isVi = locale === "vi";

  return useMutation({
    mutationFn: updateCustomDomainRequest,
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: PORTFOLIOS_QUERY_KEY });
      toast.success(
        data.custom_domain
          ? isVi
            ? `Đã lưu tên miền riêng ${data.custom_domain}!`
            : `Saved custom domain ${data.custom_domain}!`
          : isVi
            ? "Đã gỡ tên miền riêng."
            : "Custom domain removed.",
      );
    },
    onError: (error) => {
      if (error instanceof ApiClientError && error.status === 402) return;
      const msg =
        error instanceof ApiClientError
          ? error.message
          : isVi
            ? "Không thể cập nhật tên miền riêng."
            : "Unable to update custom domain.";
      toast.error(msg, { duration: 6000 });
    },
  });
}
