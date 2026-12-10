"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { USER_CLASS_OPTIONS } from "@/features/auth/schemas";
import { getProfileDict, useI18n } from "@/lib/i18n";
import type { UserClass } from "@/types/api";
import type { ProfileFormData } from "../schemas";

interface PersonalInfoTabProps {
  data: ProfileFormData;
  onChange: (patch: Partial<ProfileFormData>) => void;
}

export function PersonalInfoTab({ data, onChange }: PersonalInfoTabProps) {
  const { locale } = useI18n();
  const t = getProfileDict(locale).personal;

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div className="space-y-1.5">
        <Label htmlFor="prof-fullname">{t.fullName} *</Label>
        <Input
          id="prof-fullname"
          value={data.full_name}
          onChange={(e) => onChange({ full_name: e.target.value })}
          placeholder="Nguyễn Văn A / Alex Nguyen"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="prof-class">{t.userClass} *</Label>
        <select
          id="prof-class"
          value={data.user_class}
          onChange={(e) => onChange({ user_class: e.target.value as UserClass })}
          className="flex h-10 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {USER_CLASS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5 md:col-span-2">
        <Label htmlFor="prof-title">{t.title}</Label>
        <Input
          id="prof-title"
          value={data.title ?? ""}
          onChange={(e) => onChange({ title: e.target.value || null })}
          placeholder={t.titlePlaceholder}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="prof-current-role">{t.currentRole}</Label>
        <Input
          id="prof-current-role"
          value={data.current_role ?? ""}
          onChange={(e) => onChange({ current_role: e.target.value || null })}
          placeholder={t.currentRolePlaceholder}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="prof-target-role">{t.targetRole}</Label>
        <Input
          id="prof-target-role"
          value={data.target_role ?? ""}
          onChange={(e) => onChange({ target_role: e.target.value || null })}
          placeholder={t.targetRolePlaceholder}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="prof-location">{t.location}</Label>
        <Input
          id="prof-location"
          value={data.location ?? ""}
          onChange={(e) => onChange({ location: e.target.value || null })}
          placeholder={t.locationPlaceholder}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="prof-linkedin">{t.linkedin}</Label>
        <Input
          id="prof-linkedin"
          value={data.linkedin_url ?? ""}
          onChange={(e) => onChange({ linkedin_url: e.target.value || null })}
          placeholder="https://linkedin.com/in/..."
        />
      </div>

      <div className="space-y-1.5 md:col-span-2">
        <Label htmlFor="prof-github">{t.github}</Label>
        <Input
          id="prof-github"
          value={data.github_url ?? ""}
          onChange={(e) => onChange({ github_url: e.target.value || null })}
          placeholder="https://github.com/..."
        />
      </div>

      <div className="space-y-1.5 md:col-span-2">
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
