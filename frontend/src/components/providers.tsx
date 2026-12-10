"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { DEFAULT_LOCALE, I18nProvider, type Locale } from "@/lib/i18n";
import { createQueryClient } from "@/lib/query-client";

interface ProvidersProps {
  initialLocale?: Locale;
  children: ReactNode;
}

export function Providers({ initialLocale = DEFAULT_LOCALE, children }: ProvidersProps) {
  const [queryClient] = useState(() => createQueryClient());

  return (
    <I18nProvider initialLocale={initialLocale}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </I18nProvider>
  );
}
