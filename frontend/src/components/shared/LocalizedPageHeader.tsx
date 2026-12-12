"use client";

import { useEffect } from "react";
import {
  getBillingDict,
  getCareerDict,
  getPortfolioDict,
  getProfileDict,
  getResumeDict,
  useI18n,
} from "@/lib/i18n";

type PageHeaderSection = "profile" | "resume" | "career" | "portfolio" | "billing";

type LocalizedPageHeaderProps =
  | { section: PageHeaderSection }
  | {
      titleVi: string;
      titleEn: string;
      subtitleVi: string;
      subtitleEn: string;
    };

export function LocalizedPageHeader(props: LocalizedPageHeaderProps) {
  const { locale, isVi } = useI18n();

  let title: string;
  let subtitle: string;
  if ("section" in props) {
    const content =
      props.section === "profile"
        ? getProfileDict(locale)
        : props.section === "resume"
          ? getResumeDict(locale)
          : props.section === "career"
            ? getCareerDict(locale)
            : props.section === "portfolio"
              ? getPortfolioDict(locale)
              : getBillingDict(locale);
    title = content.pageTitle;
    subtitle = content.pageSubtitle;
  } else {
    title = isVi ? props.titleVi : props.titleEn;
    subtitle = isVi ? props.subtitleVi : props.subtitleEn;
  }

  useEffect(() => {
    document.title = `${title} | CareerOS AI`;
  }, [title]);

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-foreground lg:text-3xl">
        {title}
      </h1>
      <p className="mt-1 text-sm text-text-secondary">{subtitle}</p>
    </div>
  );
}
