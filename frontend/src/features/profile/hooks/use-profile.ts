"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ApiClientError } from "@/lib/api-client";
import { getProfileDict, useI18n } from "@/lib/i18n";
import { fetchUserProfile, updateUserProfile } from "../api";
import type { ProfileFormData } from "../schemas";

export const PROFILE_QUERY_KEY = ["user-profile"] as const;

export function useUserProfileQuery() {
  return useQuery({
    queryKey: PROFILE_QUERY_KEY,
    queryFn: fetchUserProfile,
  });
}

export function useUpdateUserProfileMutation() {
  const queryClient = useQueryClient();
  const { locale } = useI18n();
  const t = getProfileDict(locale);

  return useMutation({
    mutationFn: (payload: ProfileFormData) => updateUserProfile(payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(PROFILE_QUERY_KEY, updated);
      toast.success(t.savedToast);
    },
    onError: (error) => {
      const message = error instanceof ApiClientError ? error.message : t.saveError;
      toast.error(message, { duration: 6000 });
    },
  });
}
