"use client";

import {
  getBillingDict,
  getCareerDict,
  getPortfolioDict,
  getProfileDict,
  getResumeDict,
  useI18n,
} from "@/lib/i18n";

type PageHeaderSection = "profile" | "resume" | "career" | "portfolio" | "billing";

interface LocalizedPageHeaderProps {
  section: PageHeaderSection;
}

export function LocalizedPageHeader({ section }: LocalizedPageHeaderProps) {
  const { locale } = useI18n();
  const content =
    section === "profile"
      ? getProfileDict(locale)
      : section === "resume"
        ? getResumeDict(locale)
        : section === "career"
          ? getCareerDict(locale)
          : section === "portfolio"
            ? getPortfolioDict(locale)
            : getBillingDict(locale);

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-foreground lg:text-3xl">
        {content.pageTitle}
      </h1>
      <p className="mt-1 text-sm text-text-secondary">{content.pageSubtitle}</p>
    </div>
  );
}
