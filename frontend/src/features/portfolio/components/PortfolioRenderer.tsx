import { Award, Briefcase, FileDown, Globe, GraduationCap, MapPin } from "lucide-react";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getTaxonomyBreadcrumb } from "@/features/profile/taxonomy";
import { getPortfolioDict, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { PortfolioContent, PortfolioTemplate, PublicPortfolio } from "../schemas";

const TEMPLATE_STYLES: Record<
  PortfolioTemplate,
  { headerBg: string; accentText: string }
> = {
  it_professional: {
    headerBg: "bg-gradient-to-r from-blue-700 to-slate-900 text-white",
    accentText: "text-blue-600",
  },
  data_analyst: {
    headerBg: "bg-gradient-to-r from-emerald-700 to-teal-900 text-white",
    accentText: "text-emerald-600",
  },
  engineer: {
    headerBg: "bg-gradient-to-r from-indigo-700 to-slate-900 text-white",
    accentText: "text-indigo-600",
  },
  manager: {
    headerBg: "bg-gradient-to-r from-slate-900 to-zinc-800 text-white",
    accentText: "text-slate-900",
  },
};

interface PortfolioRendererProps {
  fullName: string;
  location?: string | null;
  linkedinUrl?: string | null;
  githubUrl?: string | null;
  avatarUrl?: string | null;
  industryGroupCode?: string | null;
  industrySectorCode?: string | null;
  specializationCode?: string | null;
  template: PortfolioTemplate;
  content: PortfolioContent;
  language?: Locale;
  pdfUrl?: string | null;
  experiences?: PublicPortfolio["experiences"];
  educations?: PublicPortfolio["educations"];
  certifications?: PublicPortfolio["certifications"];
}

export function PortfolioRenderer({
  fullName,
  location,
  linkedinUrl,
  githubUrl,
  avatarUrl,
  industryGroupCode,
  industrySectorCode,
  specializationCode,
  template,
  content,
  language,
  pdfUrl,
  experiences = [],
  educations = [],
  certifications = [],
}: PortfolioRendererProps) {
  const effectiveLang: Locale = language ?? content.language ?? "vi";
  const dict = getPortfolioDict(effectiveLang);
  const labels = dict.renderer;
  const theme = TEMPLATE_STYLES[template];
  const badgeLabel = dict.templates[template].badge;
  const taxonomyBreadcrumb = getTaxonomyBreadcrumb(
    industryGroupCode,
    industrySectorCode,
    specializationCode,
    effectiveLang,
  );

  // Strictly prevent untranslated raw Vietnamese profile fields from leaking into EN portfolios.
  const displayLocation =
    content.localized_location ?? (effectiveLang === "vi" ? (location ?? null) : null);
  const displayExperiences =
    content.experiences.length > 0
      ? content.experiences
      : effectiveLang === "vi"
        ? experiences
        : [];
  const displayEducations =
    content.educations.length > 0
      ? content.educations
      : effectiveLang === "vi"
        ? educations
        : [];
  const displayCertifications =
    content.certifications.length > 0
      ? content.certifications
      : effectiveLang === "vi"
        ? certifications
        : [];

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
      <header className={cn("p-6 sm:p-10", theme.headerBg)}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <UserAvatar
              src={avatarUrl}
              name={fullName}
              size="xl"
              className="border-2 border-white/35 bg-white/15 text-white shadow-md"
            />
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-block rounded-full bg-white/15 px-3 py-0.5 text-xs font-medium">
                  {badgeLabel}
                </span>
                {taxonomyBreadcrumb ? (
                  <span className="inline-block rounded-full bg-white/10 px-3 py-0.5 text-[11px] text-white/85">
                    {taxonomyBreadcrumb}
                  </span>
                ) : null}
              </div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{fullName}</h1>
              <p className="text-base font-medium text-white/90">{content.hero_title}</p>
              <p className="max-w-2xl text-sm text-white/75">{content.hero_subtitle}</p>
              {displayLocation ? (
                <p className="inline-flex items-center gap-1.5 text-xs text-white/70">
                  <MapPin className="h-3.5 w-3.5" />
                  {displayLocation}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {pdfUrl ? (
              <Button size="sm" variant="secondary" asChild>
                <a href={pdfUrl} target="_blank" rel="noreferrer">
                  <FileDown className="mr-1.5 h-4 w-4" />
                  {labels.pdfPortfolio}
                </a>
              </Button>
            ) : null}
            {linkedinUrl ? (
              <Button
                size="sm"
                variant="outline"
                className="border-white/30 bg-white/10 text-white hover:bg-white/20"
                asChild
              >
                <a href={linkedinUrl} target="_blank" rel="noreferrer">
                  <Globe className="mr-1.5 h-3.5 w-3.5" />
                  LinkedIn
                </a>
              </Button>
            ) : null}
            {githubUrl ? (
              <Button
                size="sm"
                variant="outline"
                className="border-white/30 bg-white/10 text-white hover:bg-white/20"
                asChild
              >
                <a href={githubUrl} target="_blank" rel="noreferrer">
                  GitHub
                </a>
              </Button>
            ) : null}
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {content.highlights.map((h) => (
            <div key={h.label} className="rounded-lg bg-white/10 p-3 backdrop-blur-sm">
              <p className="font-mono text-2xl font-bold">{h.metric}</p>
              <p className="text-xs text-white/80">{h.label}</p>
            </div>
          ))}
        </div>
      </header>

      <div className="space-y-8 p-6 sm:p-10">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-foreground">{labels.about}</h2>
          <p className="text-sm leading-relaxed text-text-secondary">{content.about}</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">{labels.coreSkills}</h2>
          <div className="flex flex-wrap gap-2">
            {content.core_skills.map((skill) => (
              <Badge key={skill} variant="default" className="px-3 py-1 text-xs">
                {skill}
              </Badge>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">{labels.projects}</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {content.projects.map((proj) => (
              <Card key={proj.name}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">{proj.name}</CardTitle>
                  <p className={cn("text-xs font-semibold", theme.accentText)}>{proj.role}</p>
                </CardHeader>
                <CardContent className="space-y-2.5 text-sm">
                  <p className="text-text-secondary">{proj.summary}</p>
                  <p className="text-xs font-medium text-foreground">
                    {labels.impact}:{" "}
                    <span className="font-normal text-text-secondary">{proj.impact}</span>
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {proj.technologies.map((tech) => (
                      <Badge key={tech} variant="outline" className="font-mono text-[11px]">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {displayExperiences.length > 0 ? (
          <section className="space-y-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
              <Briefcase className="h-5 w-5 text-primary" />
              {labels.experiences}
            </h2>
            <div className="space-y-3">
              {displayExperiences.map((exp, idx) => (
                <div
                  key={`${exp.company}-${exp.start_date}-${idx}`}
                  className="rounded-lg border border-border p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-foreground">
                      {exp.position} · {exp.company}
                    </h3>
                    <span className="font-mono text-xs text-text-muted">
                      {exp.start_date} – {exp.is_current ? labels.present : (exp.end_date ?? "")}
                    </span>
                  </div>
                  {exp.description ? (
                    <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
                      {exp.description}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {displayEducations.length > 0 ? (
          <section className="space-y-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
              <GraduationCap className="h-5 w-5 text-primary" />
              {labels.educations}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {displayEducations.map((edu, idx) => (
                <div
                  key={`${edu.institution}-${edu.degree}-${idx}`}
                  className="rounded-lg border border-border p-3.5"
                >
                  <p className="text-sm font-semibold text-foreground">
                    {edu.degree}
                    {edu.field_of_study ? ` · ${edu.field_of_study}` : ""}
                  </p>
                  <p className="text-xs text-text-secondary">{edu.institution}</p>
                  {edu.start_year || edu.end_year ? (
                    <p className="mt-1 font-mono text-[11px] text-text-muted">
                      {edu.start_year ?? ""}
                      {edu.start_year && edu.end_year ? " – " : ""}
                      {edu.end_year ?? ""}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {displayCertifications.length > 0 ? (
          <section className="space-y-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
              <Award className="h-5 w-5 text-primary" />
              {labels.certifications}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {displayCertifications.map((cert, idx) => (
                <div
                  key={`${cert.name}-${idx}`}
                  className="rounded-lg border border-border p-3.5"
                >
                  <p className="text-sm font-semibold text-foreground">{cert.name}</p>
                  <p className="text-xs text-text-secondary">{cert.issuer}</p>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <footer className="rounded-lg border border-primary/20 bg-primary-soft/60 p-4 text-center text-sm font-medium text-foreground">
          {content.call_to_action}
        </footer>
      </div>
    </div>
  );
}
