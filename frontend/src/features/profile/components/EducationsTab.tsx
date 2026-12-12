"use client";

import { GraduationCap, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getProfileDict, useI18n } from "@/lib/i18n";
import type { EducationItem } from "../schemas";

interface EducationsTabProps {
  items: EducationItem[];
  onChange: (items: EducationItem[]) => void;
}

export function EducationsTab({ items, onChange }: EducationsTabProps) {
  const { locale, isVi } = useI18n();
  const t = getProfileDict(locale).educations;

  function handleAdd() {
    onChange([
      ...items,
      {
        institution: "",
        degree: "",
        field_of_study: "",
        start_year: null,
        end_year: null,
      },
    ]);
  }

  function handleUpdate(index: number, patch: Partial<EducationItem>) {
    onChange(items.map((item, idx) => (idx === index ? { ...item, ...patch } : item)));
  }

  function handleRemove(index: number) {
    onChange(items.filter((_, idx) => idx !== index));
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-text-secondary">
          {isVi
            ? "Cập nhật nền tảng đào tạo đại học, cao đẳng hoặc chương trình chuyên sâu."
            : "Add your university degrees, diplomas, or specialized training programs."}
        </p>
        <Button type="button" size="sm" onClick={handleAdd}>
          <Plus className="mr-1.5 h-4 w-4" />
          {t.addBtn}
        </Button>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border p-10 text-center">
          <GraduationCap className="h-10 w-10 text-text-muted" />
          <h3 className="mt-3 text-base font-semibold">{t.title}</h3>
          <p className="mt-1 text-sm text-text-secondary">{t.empty}</p>
          <Button type="button" className="mt-4" onClick={handleAdd}>
            <Plus className="mr-1.5 h-4 w-4" />
            {t.addBtn}
          </Button>
        </div>
      ) : (
        items.map((edu, index) => (
          <Card key={edu.id ?? `edu-${index}`}>
            <CardContent className="space-y-4 p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-text-muted">
                  #{index + 1} · {t.title.toUpperCase()}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemove(index)}
                  className="text-error hover:bg-error/10"
                  aria-label={t.remove}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-1.5 md:col-span-2">
                  <Label htmlFor={`edu-school-${index}`}>{t.school} *</Label>
                  <Input
                    id={`edu-school-${index}`}
                    name={`edu_school_${index}`}
                    value={edu.institution}
                    onChange={(e) => handleUpdate(index, { institution: e.target.value })}
                    placeholder={isVi ? "VD: Đại học Bách Khoa TP.HCM" : "e.g. HCMUT / Stanford University"}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`edu-degree-${index}`}>{t.degree} *</Label>
                  <Input
                    id={`edu-degree-${index}`}
                    name={`edu_degree_${index}`}
                    value={edu.degree}
                    onChange={(e) => handleUpdate(index, { degree: e.target.value })}
                    placeholder={isVi ? "VD: Kỹ sư / Cử nhân" : "e.g. Bachelor of Engineering"}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`edu-field-${index}`}>{t.field}</Label>
                  <Input
                    id={`edu-field-${index}`}
                    name={`edu_field_${index}`}
                    value={edu.field_of_study ?? ""}
                    onChange={(e) =>
                      handleUpdate(index, { field_of_study: e.target.value || null })
                    }
                    placeholder={isVi ? "VD: Khoa học Máy tính" : "e.g. Computer Science"}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`edu-start-${index}`}>{t.startYear}</Label>
                  <Input
                    id={`edu-start-${index}`}
                    name={`edu_start_${index}`}
                    type="number"
                    value={edu.start_year ?? ""}
                    onChange={(e) =>
                      handleUpdate(index, {
                        start_year: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    placeholder="2018"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`edu-end-${index}`}>{t.endYear}</Label>
                  <Input
                    id={`edu-end-${index}`}
                    name={`edu_end_${index}`}
                    type="number"
                    value={edu.end_year ?? ""}
                    onChange={(e) =>
                      handleUpdate(index, {
                        end_year: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    placeholder="2022"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
