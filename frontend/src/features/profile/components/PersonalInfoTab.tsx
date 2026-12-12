"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getProfileDict, useI18n } from "@/lib/i18n";
import type { ProfileFormData } from "../schemas";
import { deriveLegacyUserClass } from "../taxonomy";
import { CareerTaxonomySelector } from "./CareerTaxonomySelector";

interface PersonalInfoTabProps {
  data: ProfileFormData;
  onChange: (patch: Partial<ProfileFormData>) => void;
  requirePositioning?: boolean;
}

export function PersonalInfoTab({
  data,
  onChange,
  requirePositioning = false,
}: PersonalInfoTabProps) {
  const { locale } = useI18n();
  const t = getProfileDict(locale).personal;

  return (
    <div className="grid min-w-0 gap-5 md:grid-cols-2">
      <div className="min-w-0 space-y-1.5 md:col-span-2">
        <Label htmlFor="prof-fullname">{t.fullName} *</Label>
        <Input
          id="prof-fullname"
          value={data.full_name}
          onChange={(e) => onChange({ full_name: e.target.value })}
          placeholder="Nguyễn Văn A / Alex Nguyen"
        />
      </div>

      <CareerTaxonomySelector
        groupCode={data.industry_group_code}
        sectorCode={data.industry_sector_code}
        specCode={data.specialization_code}
        onChange={(patch) =>
          onChange({
            ...patch,
            user_class: deriveLegacyUserClass(
              patch.industry_group_code,
              patch.industry_sector_code,
              patch.specialization_code,
            ),
          })
        }
      />

      <div className="min-w-0 space-y-1.5 md:col-span-2">
        <Label htmlFor="prof-title">{t.title}</Label>
        <Input
          id="prof-title"
          value={data.title ?? ""}
          onChange={(e) => onChange({ title: e.target.value || null })}
          placeholder={t.titlePlaceholder}
        />
      </div>

      <div className="min-w-0 space-y-1.5">
        <Label htmlFor="prof-current-role">{t.currentRole}</Label>
        <Input
          id="prof-current-role"
          value={data.current_role ?? ""}
          onChange={(e) => onChange({ current_role: e.target.value || null })}
          placeholder={t.currentRolePlaceholder}
        />
      </div>

      <div className="min-w-0 space-y-1.5">
        <Label htmlFor="prof-target-role">
          {t.targetRole}
          {requirePositioning ? " *" : ""}
        </Label>
        <Input
          id="prof-target-role"
          value={data.target_role ?? ""}
          onChange={(e) => onChange({ target_role: e.target.value || null })}
          placeholder={t.targetRolePlaceholder}
        />
      </div>

      <div className="min-w-0 space-y-1.5">
        <Label htmlFor="prof-location">{t.location}</Label>
        <Input
          id="prof-location"
          value={data.location ?? ""}
          onChange={(e) => onChange({ location: e.target.value || null })}
          placeholder={t.locationPlaceholder}
        />
      </div>

      <div className="min-w-0 space-y-1.5">
        <Label htmlFor="prof-linkedin">{t.linkedin}</Label>
        <Input
          id="prof-linkedin"
          value={data.linkedin_url ?? ""}
          onChange={(e) => onChange({ linkedin_url: e.target.value || null })}
          placeholder="https://linkedin.com/in/..."
        />
      </div>

      <div className="min-w-0 space-y-1.5 md:col-span-2">
        <Label htmlFor="prof-github">{t.github}</Label>
        <Input
          id="prof-github"
          value={data.github_url ?? ""}
          onChange={(e) => onChange({ github_url: e.target.value || null })}
          placeholder="https://github.com/..."
        />
      </div>

      <div className="min-w-0 space-y-1.5 md:col-span-2">
        <Label htmlFor="prof-bio">{t.bio}</Label>
        <textarea
          id="prof-bio"
          rows={4}
          value={data.bio ?? ""}
          onChange={(e) => onChange({ bio: e.target.value || null })}
          placeholder={t.bioPlaceholder}
          className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        />
      </div>
    </div>
  );
}
