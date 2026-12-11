"use client";

import { Camera, Loader2, Trash2 } from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getProfileDict, useI18n } from "@/lib/i18n";
import { useDeleteAvatarMutation, useUploadAvatarMutation } from "../hooks/use-profile";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);

interface AvatarUploadCardProps {
  fullName: string;
  avatarUrl?: string | null;
}

export function AvatarUploadCard({ fullName, avatarUrl }: AvatarUploadCardProps) {
  const { locale } = useI18n();
  const t = getProfileDict(locale).avatar;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const uploadMutation = useUploadAvatarMutation();
  const deleteMutation = useDeleteAvatarMutation();
  const [localError, setLocalError] = useState<string | null>(null);

  const isBusy = uploadMutation.isPending || deleteMutation.isPending;

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    setLocalError(null);
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!ALLOWED_MIME.has(file.type)) {
      setLocalError(t.invalidType);
      return;
    }
    if (file.size > MAX_BYTES) {
      setLocalError(t.tooLarge);
      return;
    }

    try {
      await uploadMutation.mutateAsync(file);
    } catch {
      // Handled via mutation onError toast.
    }
  }

  async function handleRemove() {
    setLocalError(null);
    try {
      await deleteMutation.mutateAsync();
    } catch {
      // Handled via mutation onError toast.
    }
  }

  return (
    <Card>
      <CardContent className="space-y-3 p-5">
        {localError ? <Alert variant="error">{localError}</Alert> : null}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <UserAvatar
              src={avatarUrl}
              name={fullName}
              size="xl"
              className="ring-2 ring-primary/15"
            />
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-foreground">{t.title}</h2>
              <p className="text-xs text-text-secondary">{t.subtitle}</p>
              <p className="text-[11px] text-text-muted">{t.hint}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
              disabled={isBusy}
            />
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isBusy}
              onClick={() => inputRef.current?.click()}
            >
              {uploadMutation.isPending ? (
                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
              ) : (
                <Camera className="mr-1.5 h-4 w-4" />
              )}
              {uploadMutation.isPending
                ? t.uploading
                : avatarUrl
                  ? t.changeCta
                  : t.uploadCta}
            </Button>

            {avatarUrl ? (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={isBusy}
                onClick={handleRemove}
                className="text-error hover:bg-error/10 hover:text-error"
              >
                {deleteMutation.isPending ? (
                  <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="mr-1.5 h-4 w-4" />
                )}
                {t.removeCta}
              </Button>
            ) : null}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
