"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ApiClientError } from "@/lib/api-client";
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

  return useMutation({
    mutationFn: generatePortfolioRequest,
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: PORTFOLIOS_QUERY_KEY });
      toast.success(`Đã xuất bản Portfolio tại /p/${data.slug}!`);
    },
    onError: (error) => {
      if (error instanceof ApiClientError && error.status === 402) return;
      const msg =
        error instanceof ApiClientError
          ? error.message
          : "Không thể khởi tạo Portfolio.";
      toast.error(msg, { duration: 6000 });
    },
  });
}
