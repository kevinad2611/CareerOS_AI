"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { PORTFOLIOS_QUERY_KEY } from "@/features/portfolio/hooks/use-portfolio";
import { ApiClientError } from "@/lib/api-client";
import { getProfileDict, useI18n } from "@/lib/i18n";
import {
  deleteUserAvatar,
  fetchUserProfile,
  updateUserProfile,
  uploadUserAvatar,
} from "../api";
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
      void queryClient.invalidateQueries({ queryKey: ["analytics-overview"] });
      toast.success(t.savedToast);
    },
    onError: (error) => {
      const message = error instanceof ApiClientError ? error.message : t.saveError;
      toast.error(message, { duration: 6000 });
    },
  });
}

export function useUploadAvatarMutation() {
  const queryClient = useQueryClient();
  const { locale } = useI18n();
  const t = getProfileDict(locale).avatar;

  return useMutation({
    mutationFn: (file: File) => uploadUserAvatar(file),
    onSuccess: (updated) => {
      queryClient.setQueryData(PROFILE_QUERY_KEY, updated);
      void queryClient.invalidateQueries({ queryKey: PORTFOLIOS_QUERY_KEY });
      toast.success(t.uploadSuccess);
    },
    onError: (error) => {
      const message = error instanceof ApiClientError ? error.message : t.uploadError;
      toast.error(message, { duration: 6000 });
    },
  });
}

export function useDeleteAvatarMutation() {
  const queryClient = useQueryClient();
  const { locale } = useI18n();
  const t = getProfileDict(locale).avatar;

  return useMutation({
    mutationFn: deleteUserAvatar,
    onSuccess: (updated) => {
      queryClient.setQueryData(PROFILE_QUERY_KEY, updated);
      void queryClient.invalidateQueries({ queryKey: PORTFOLIOS_QUERY_KEY });
      toast.success(t.removeSuccess);
    },
    onError: (error) => {
      const message = error instanceof ApiClientError ? error.message : t.removeError;
      toast.error(message, { duration: 6000 });
    },
  });
}
