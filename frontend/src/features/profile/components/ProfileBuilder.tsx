"use client";

import { Loader2, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getProfileDict, useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useUpdateUserProfileMutation, useUserProfileQuery } from "../hooks/use-profile";
import { profileFormSchema, type ProfileFormData } from "../schemas";
import { AvatarUploadCard } from "./AvatarUploadCard";
import { CertificationsTab } from "./CertificationsTab";
import { EducationsTab } from "./EducationsTab";
import { ExperiencesTab } from "./ExperiencesTab";
import { PersonalInfoTab } from "./PersonalInfoTab";
import { SkillsTab } from "./SkillsTab";

type TabId = "personal" | "experiences" | "educations" | "skills" | "certifications";

const EMPTY_FORM: ProfileFormData = {
  full_name: "",
  title: null,
  user_class: "engineer",
  current_role: null,
  target_role: null,
  location: null,
  bio: null,
  linkedin_url: null,
  github_url: null,
  industry_group_code: null,
  industry_sector_code: null,
  specialization_code: null,
  experiences: [],
  educations: [],
  skills: [],
  certifications: [],
};

export function ProfileBuilder() {
  const { locale, isVi } = useI18n();
  const t = getProfileDict(locale);
  const profileQuery = useUserProfileQuery();
  const updateMutation = useUpdateUserProfileMutation();

  const [activeTab, setActiveTab] = useState<TabId>("personal");
  const [formData, setFormData] = useState<ProfileFormData>(EMPTY_FORM);
  const [validationError, setValidationError] = useState<string | null>(null);

  const tabs: { id: TabId; label: string }[] = [
    { id: "personal", label: t.tabs.personal },
    { id: "experiences", label: t.tabs.experiences },
    { id: "educations", label: t.tabs.educations },
    { id: "skills", label: t.tabs.skills },
    { id: "certifications", label: t.tabs.certifications },
  ];

  useEffect(() => {
    if (profileQuery.data) {
      const { completeness_score: _score, avatar_url: _avatar, ...rest } = profileQuery.data;
      void _score;
      void _avatar;
      setFormData(rest);
    }
  }, [profileQuery.data]);

  async function handleSave() {
    setValidationError(null);
    const parsed = profileFormSchema.safeParse(formData);
    if (!parsed.success) {
      setValidationError(parsed.error.issues[0]?.message ?? t.validationError);
      return;
    }
    await updateMutation.mutateAsync(parsed.data);
  }

  if (profileQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  if (profileQuery.isError) {
    return (
      <Alert variant="error">
        {isVi
          ? "Không thể tải hồ sơ cá nhân. Vui lòng kiểm tra kết nối và tải lại trang."
          : "Unable to load career profile. Please check your connection and reload."}
      </Alert>
    );
  }

  const completeness = profileQuery.data?.completeness_score ?? 0;

  return (
    <div className="space-y-6 pb-20 lg:pb-6">
      <AvatarUploadCard
        fullName={profileQuery.data?.full_name ?? formData.full_name}
        avatarUrl={profileQuery.data?.avatar_url}
      />

      <Card>
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-foreground">{t.completenessLabel}</span>
              <span className="font-mono font-bold text-primary">{completeness}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${completeness}%` }}
              />
            </div>
          </div>

          <Button
            type="button"
            onClick={handleSave}
            disabled={updateMutation.isPending}
            className="hidden sm:inline-flex"
          >
            {updateMutation.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            {updateMutation.isPending ? t.saving : t.saveCta}
          </Button>
        </CardContent>
      </Card>

      {validationError ? <Alert variant="error">{validationError}</Alert> : null}

      <div className="flex gap-2 overflow-x-auto border-b border-border pb-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "min-h-[40px] whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors",
              activeTab === tab.id
                ? "bg-primary text-white"
                : "text-text-secondary hover:bg-surface-muted hover:text-foreground",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <Card>
        <CardContent className="p-5 sm:p-6">
          {activeTab === "personal" ? (
            <PersonalInfoTab
              data={formData}
              onChange={(patch) => setFormData((prev) => ({ ...prev, ...patch }))}
            />
          ) : null}
          {activeTab === "experiences" ? (
            <ExperiencesTab
              items={formData.experiences}
              onChange={(experiences) => setFormData((prev) => ({ ...prev, experiences }))}
            />
          ) : null}
          {activeTab === "educations" ? (
            <EducationsTab
              items={formData.educations}
              onChange={(educations) => setFormData((prev) => ({ ...prev, educations }))}
            />
          ) : null}
          {activeTab === "skills" ? (
            <SkillsTab
              items={formData.skills}
              onChange={(skills) => setFormData((prev) => ({ ...prev, skills }))}
            />
          ) : null}
          {activeTab === "certifications" ? (
            <CertificationsTab
              items={formData.certifications}
              onChange={(certifications) =>
                setFormData((prev) => ({ ...prev, certifications }))
              }
            />
          ) : null}
        </CardContent>
      </Card>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-surface p-3 sm:hidden">
        <Button
          type="button"
          onClick={handleSave}
          disabled={updateMutation.isPending}
          className="w-full"
        >
          {updateMutation.isPending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          {updateMutation.isPending ? t.saving : t.saveCta}
        </Button>
      </div>
    </div>
  );
}
