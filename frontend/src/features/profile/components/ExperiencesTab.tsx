"use client";

import { Briefcase, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ExperienceItem } from "../schemas";

interface ExperiencesTabProps {
  items: ExperienceItem[];
  onChange: (items: ExperienceItem[]) => void;
}

export function ExperiencesTab({ items, onChange }: ExperiencesTabProps) {
  function handleAdd() {
    onChange([
      ...items,
      {
        company: "",
        position: "",
        start_date: "",
        end_date: null,
        is_current: false,
        description: "",
      },
    ]);
  }

  function handleUpdate(index: number, patch: Partial<ExperienceItem>) {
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
          Ghi rõ thành tựu định lượng để AI Resume Analyzer và Portfolio nổi bật hơn.
        </p>
        <Button type="button" size="sm" onClick={handleAdd}>
          <Plus className="mr-1.5 h-4 w-4" />
          Thêm kinh nghiệm
        </Button>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border p-10 text-center">
          <Briefcase className="h-10 w-10 text-text-muted" />
          <h3 className="mt-3 text-base font-semibold">Chưa có kinh nghiệm làm việc</h3>
          <p className="mt-1 text-sm text-text-secondary">
            Thêm các vị trí đã đảm nhiệm để AI xây dựng lộ trình thăng tiến chính xác.
          </p>
          <Button type="button" className="mt-4" onClick={handleAdd}>
            <Plus className="mr-1.5 h-4 w-4" />
            Thêm kinh nghiệm đầu tiên
          </Button>
        </div>
      ) : (
        items.map((exp, index) => (
          <Card key={exp.id ?? `exp-${index}`}>
            <CardContent className="space-y-4 p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-text-muted">
                  KINH NGHIỆM #{index + 1}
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
                <div className="space-y-1.5">
                  <Label>Công ty *</Label>
                  <Input
                    value={exp.company}
                    onChange={(e) => handleUpdate(index, { company: e.target.value })}
                    placeholder="VD: FPT Software"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Chức danh *</Label>
                  <Input
                    value={exp.position}
                    onChange={(e) => handleUpdate(index, { position: e.target.value })}
                    placeholder="VD: System Engineer"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Ngày bắt đầu *</Label>
                  <Input
                    type="date"
                    value={exp.start_date}
                    onChange={(e) => handleUpdate(index, { start_date: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Ngày kết thúc</Label>
                  <Input
                    type="date"
                    disabled={exp.is_current}
                    value={exp.is_current ? "" : (exp.end_date ?? "")}
                    onChange={(e) =>
                      handleUpdate(index, { end_date: e.target.value || null })
                    }
                  />
                  <label className="mt-1 flex items-center gap-2 text-xs text-text-secondary">
                    <input
                      type="checkbox"
                      checked={exp.is_current}
                      onChange={(e) =>
                        handleUpdate(index, {
                          is_current: e.target.checked,
                          end_date: e.target.checked ? null : exp.end_date,
                        })
                      }
                    />
                    Đang làm việc tại đây
                  </label>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Mô tả công việc &amp; thành tựu</Label>
                <textarea
                  rows={3}
                  value={exp.description ?? ""}
                  onChange={(e) =>
                    handleUpdate(index, { description: e.target.value || null })
                  }
                  placeholder="- Vận hành hệ thống 200+ server với uptime 99.95%..."
                  className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
