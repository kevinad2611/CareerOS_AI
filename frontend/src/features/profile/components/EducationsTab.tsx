"use client";

import { GraduationCap, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { EducationItem } from "../schemas";

interface EducationsTabProps {
  items: EducationItem[];
  onChange: (items: EducationItem[]) => void;
}

export function EducationsTab({ items, onChange }: EducationsTabProps) {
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
    onChange(
      items.map((item, idx) => (idx === index ? { ...item, ...patch } : item)),
    );
  }

  function handleRemove(index: number) {
    onChange(items.filter((_, idx) => idx !== index));
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-text-secondary">
          Cập nhật nền tảng đào tạo đại học, cao đẳng hoặc chương trình chuyên sâu.
        </p>
        <Button type="button" size="sm" onClick={handleAdd}>
          <Plus className="mr-1.5 h-4 w-4" />
          Thêm học vấn
        </Button>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border p-10 text-center">
          <GraduationCap className="h-10 w-10 text-text-muted" />
          <h3 className="mt-3 text-base font-semibold">Chưa có thông tin học vấn</h3>
          <p className="mt-1 text-sm text-text-secondary">
            Thêm trường và chuyên ngành của bạn để hoàn thiện hồ sơ Portfolio.
          </p>
          <Button type="button" className="mt-4" onClick={handleAdd}>
            <Plus className="mr-1.5 h-4 w-4" />
            Thêm học vấn đầu tiên
          </Button>
        </div>
      ) : (
        items.map((edu, index) => (
          <Card key={edu.id ?? `edu-${index}`}>
            <CardContent className="space-y-4 p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-text-muted">
                  HỌC VẤN #{index + 1}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemove(index)}
                  className="text-error hover:bg-error/10"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-1.5 md:col-span-2">
                  <Label>Trường / Cơ sở đào tạo *</Label>
                  <Input
                    value={edu.institution}
                    onChange={(e) => handleUpdate(index, { institution: e.target.value })}
                    placeholder="VD: Đại học Bách Khoa TP.HCM"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Bằng cấp *</Label>
                  <Input
                    value={edu.degree}
                    onChange={(e) => handleUpdate(index, { degree: e.target.value })}
                    placeholder="VD: Kỹ sư / Cử nhân"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Chuyên ngành</Label>
                  <Input
                    value={edu.field_of_study ?? ""}
                    onChange={(e) =>
                      handleUpdate(index, { field_of_study: e.target.value || null })
                    }
                    placeholder="VD: Khoa học Máy tính"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Năm bắt đầu</Label>
                  <Input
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
                  <Label>Năm tốt nghiệp</Label>
                  <Input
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
