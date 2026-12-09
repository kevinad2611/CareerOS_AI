"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { USER_CLASS_OPTIONS } from "@/features/auth/schemas";
import type { UserClass } from "@/types/api";
import type { ProfileFormData } from "../schemas";

interface PersonalInfoTabProps {
  data: ProfileFormData;
  onChange: (patch: Partial<ProfileFormData>) => void;
}

export function PersonalInfoTab({ data, onChange }: PersonalInfoTabProps) {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div className="space-y-1.5">
        <Label htmlFor="prof-fullname">Họ và tên *</Label>
        <Input
          id="prof-fullname"
          value={data.full_name}
          onChange={(e) => onChange({ full_name: e.target.value })}
          placeholder="Nguyễn Văn A"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="prof-class">Nhóm nghề nghiệp *</Label>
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
        <Label htmlFor="prof-title">Chức danh chuyên môn (Headline)</Label>
        <Input
          id="prof-title"
          value={data.title ?? ""}
          onChange={(e) => onChange({ title: e.target.value || null })}
          placeholder="VD: Systems & Cloud Security Engineer"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="prof-current-role">Vị trí hiện tại (Current Role)</Label>
        <Input
          id="prof-current-role"
          value={data.current_role ?? ""}
          onChange={(e) => onChange({ current_role: e.target.value || null })}
          placeholder="VD: IT Support Specialist"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="prof-target-role">Vị trí mục tiêu (Target Role)</Label>
        <Input
          id="prof-target-role"
          value={data.target_role ?? ""}
          onChange={(e) => onChange({ target_role: e.target.value || null })}
          placeholder="VD: Cloud Security Engineer"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="prof-location">Địa điểm làm việc</Label>
        <Input
          id="prof-location"
          value={data.location ?? ""}
          onChange={(e) => onChange({ location: e.target.value || null })}
          placeholder="TP. Hồ Chí Minh, Việt Nam"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="prof-linkedin">LinkedIn URL</Label>
        <Input
          id="prof-linkedin"
          value={data.linkedin_url ?? ""}
          onChange={(e) => onChange({ linkedin_url: e.target.value || null })}
          placeholder="https://linkedin.com/in/..."
        />
      </div>

      <div className="space-y-1.5 md:col-span-2">
        <Label htmlFor="prof-github">GitHub / Portfolio URL</Label>
        <Input
          id="prof-github"
          value={data.github_url ?? ""}
          onChange={(e) => onChange({ github_url: e.target.value || null })}
          placeholder="https://github.com/..."
        />
      </div>

      <div className="space-y-1.5 md:col-span-2">
        <Label htmlFor="prof-bio">Tóm tắt bản thân (Bio)</Label>
        <textarea
          id="prof-bio"
          rows={4}
          value={data.bio ?? ""}
          onChange={(e) => onChange({ bio: e.target.value || null })}
          placeholder="Tóm tắt kinh nghiệm cốt lõi, thế mạnh kỹ thuật và mục tiêu sự nghiệp..."
          className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        />
      </div>
    </div>
  );
}
