"use client";

import { Plus, Wrench, X } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PROFICIENCY_OPTIONS, type SkillItem } from "../schemas";

interface SkillsTabProps {
  items: SkillItem[];
  onChange: (items: SkillItem[]) => void;
}

export function SkillsTab({ items, onChange }: SkillsTabProps) {
  const [skillName, setSkillName] = useState("");
  const [proficiency, setProficiency] = useState<SkillItem["proficiency"]>("intermediate");
  const [years, setYears] = useState("1");

  function handleAddSkill() {
    const cleaned = skillName.trim();
    if (!cleaned) return;
    const exists = items.some(
      (item) => item.name.trim().toLowerCase() === cleaned.toLowerCase(),
    );
    if (exists) {
      setSkillName("");
      return;
    }

    onChange([
      ...items,
      {
        name: cleaned,
        proficiency,
        years_of_experience: Math.max(0, Number(years) || 0),
        category: null,
      },
    ]);
    setSkillName("");
  }

  function handleRemoveSkill(targetName: string) {
    onChange(items.filter((item) => item.name !== targetName));
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-3 rounded-xl border border-border bg-surface-muted/50 p-4 md:grid-cols-12">
        <div className="space-y-1.5 md:col-span-5">
          <Label htmlFor="skill-name-input">Tên kỹ năng</Label>
          <Input
            id="skill-name-input"
            value={skillName}
            onChange={(e) => setSkillName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddSkill();
              }
            }}
            placeholder="VD: Linux, Python, AWS, Power BI, SCADA..."
          />
        </div>
        <div className="space-y-1.5 md:col-span-3">
          <Label htmlFor="skill-level-select">Mức độ</Label>
          <select
            id="skill-level-select"
            value={proficiency}
            onChange={(e) =>
              setProficiency(e.target.value as SkillItem["proficiency"])
            }
            className="flex h-10 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground"
          >
            {PROFICIENCY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5 md:col-span-2">
          <Label htmlFor="skill-years-input">Số năm</Label>
          <Input
            id="skill-years-input"
            type="number"
            min={0}
            max={50}
            step={0.5}
            value={years}
            onChange={(e) => setYears(e.target.value)}
          />
        </div>
        <div className="flex items-end md:col-span-2">
          <Button type="button" onClick={handleAddSkill} className="w-full">
            <Plus className="mr-1 h-4 w-4" />
            Thêm
          </Button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border p-10 text-center">
          <Wrench className="h-10 w-10 text-text-muted" />
          <h3 className="mt-3 text-base font-semibold">Chưa có kỹ năng nào</h3>
          <p className="mt-1 text-sm text-text-secondary">
            Thêm các kỹ năng kỹ thuật hiện có để AI phân tích Skill Gap chính xác.
          </p>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2.5">
          {items.map((skill) => (
            <Badge
              key={skill.name}
              variant="default"
              className="gap-2 px-3 py-1.5 text-sm"
            >
              <span className="font-semibold">{skill.name}</span>
              <span className="font-mono text-xs opacity-80">
                {skill.proficiency} · {skill.years_of_experience}y
              </span>
              <button
                type="button"
                onClick={() => handleRemoveSkill(skill.name)}
                className="rounded-full p-0.5 hover:bg-primary/20"
                aria-label={`Xóa kỹ năng ${skill.name}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
