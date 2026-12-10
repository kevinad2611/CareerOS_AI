"use client";

import { Download, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getPortfolioDict, useI18n } from "@/lib/i18n";

interface QrCodeDialogProps {
  open: boolean;
  onClose: () => void;
  qrUrl: string;
  portfolioUrl: string;
  slug: string;
}

export function QrCodeDialog({
  open,
  onClose,
  qrUrl,
  portfolioUrl,
  slug,
}: QrCodeDialogProps) {
  const { locale } = useI18n();
  const t = getPortfolioDict(locale).qr;

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-secondary/60 p-4 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-sm rounded-xl border border-border bg-surface p-6 text-center shadow-xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-md p-1.5 text-text-muted hover:bg-surface-muted hover:text-foreground"
          aria-label={t.closeLabel}
        >
          <X className="h-4 w-4" />
        </button>

        <h2 id="qr-dialog-title" className="text-lg font-bold text-foreground">
          {t.title}
        </h2>
        <p className="mt-1 text-xs text-text-secondary">{t.subtitle}</p>

        <div className="mx-auto my-5 flex h-56 w-56 items-center justify-center rounded-xl border border-border bg-white p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrUrl}
            alt={`QR Code: ${portfolioUrl}`}
            className="h-full w-full object-contain"
          />
        </div>

        <p className="truncate rounded-md bg-surface-muted px-3 py-2 font-mono text-xs text-text-secondary">
          {portfolioUrl}
        </p>

        <div className="mt-4 flex gap-2">
          <Button asChild className="flex-1">
            <a href={qrUrl} download={`careeros-qr-${slug}.png`} target="_blank" rel="noreferrer">
              <Download className="mr-1.5 h-4 w-4" />
              {t.downloadPng}
            </a>
          </Button>
          <Button type="button" variant="outline" onClick={onClose}>
            {t.close}
          </Button>
        </div>
      </div>
    </div>
  );
}
