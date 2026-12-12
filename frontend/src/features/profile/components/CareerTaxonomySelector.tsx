"use client";

import { FolderTree, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import {
  CAREER_TAXONOMY_TREE,
  getTaxonomyBreadcrumb,
  getTaxonomyLabel,
} from "../taxonomy";

interface CareerTaxonomySelectorProps {
  groupCode: string | null | undefined;
  sectorCode: string | null | undefined;
  specCode: string | null | undefined;
  onChange: (patch: {
    industry_group_code: string | null;
    industry_sector_code: string | null;
    specialization_code: string | null;
  }) => void;
  layout?: "grid" | "stacked";
  requiredGroup?: boolean;
  showClear?: boolean;
  idPrefix?: string;
}

export function CareerTaxonomySelector({
  groupCode,
  sectorCode,
  specCode,
  onChange,
  layout = "grid",
  requiredGroup = false,
  showClear = true,
  idPrefix = "tax",
}: CareerTaxonomySelectorProps) {
  const { locale, isVi } = useI18n();
  const activeGroup = CAREER_TAXONOMY_TREE.find((g) => g.code === groupCode) ?? null;
  const activeSector = activeGroup?.sectors.find((s) => s.code === sectorCode) ?? null;
  const breadcrumb = getTaxonomyBreadcrumb(groupCode, sectorCode, specCode, locale);
  const isStacked = layout === "stacked";

  return (
    <div
      className={cn(
        "min-w-0 max-w-full space-y-3 overflow-hidden rounded-xl border border-border bg-surface-muted/40",
        isStacked ? "p-3.5" : "p-4 md:col-span-2",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FolderTree className="h-4 w-4 text-primary" />
          <p className="text-sm font-semibold text-foreground">
            {isVi
              ? "Nhóm ngành nghề chuẩn (3 cấp độ)"
              : "Standard Career Industry (3 Levels)"}
            {requiredGroup ? " *" : ""}
          </p>
        </div>
        {showClear && groupCode ? (
          <button
            type="button"
            onClick={() =>
              onChange({
                industry_group_code: null,
                industry_sector_code: null,
                specialization_code: null,
              })
            }
            className="inline-flex items-center gap-1 text-xs text-text-secondary hover:text-error"
          >
            <X className="h-3.5 w-3.5" />
            {isVi ? "Xóa chọn" : "Clear"}
          </button>
        ) : null}
      </div>

      <div className={cn("grid min-w-0 gap-3", isStacked ? "grid-cols-1" : "md:grid-cols-3")}>
        <div className="min-w-0 space-y-1.5">
          <Label htmlFor={`${idPrefix}-group`}>
            {isVi ? "Cấp 1 · Nhóm ngành lớn" : "Level 1 · Industry Group"}
            {requiredGroup ? " *" : ""}
          </Label>
          <select
            id={`${idPrefix}-group`}
            value={groupCode ?? ""}
            required={requiredGroup}
            onChange={(e) =>
              onChange({
                industry_group_code: e.target.value || null,
                industry_sector_code: null,
                specialization_code: null,
              })
            }
            className="flex h-10 w-full min-w-0 max-w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <option value="">
              {isVi ? "-- Chọn nhóm ngành --" : "-- Select industry group --"}
            </option>
            {CAREER_TAXONOMY_TREE.map((g) => (
              <option key={g.code} value={g.code}>
                {getTaxonomyLabel(g, locale)}
              </option>
            ))}
          </select>
        </div>

        <div className="min-w-0 space-y-1.5">
          <Label htmlFor={`${idPrefix}-sector`}>
            {isVi ? "Cấp 2 · Ngành nghề" : "Level 2 · Industry Sector"}
          </Label>
          <select
            id={`${idPrefix}-sector`}
            value={sectorCode ?? ""}
            disabled={!activeGroup}
            onChange={(e) =>
              onChange({
                industry_group_code: activeGroup?.code ?? null,
                industry_sector_code: e.target.value || null,
                specialization_code: null,
              })
            }
            className="flex h-10 w-full min-w-0 max-w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50"
          >
            <option value="">
              {isVi ? "-- Chọn ngành nghề --" : "-- Select sector --"}
            </option>
            {(activeGroup?.sectors ?? []).map((s) => (
              <option key={s.code} value={s.code}>
                {getTaxonomyLabel(s, locale)}
              </option>
            ))}
          </select>
        </div>

        <div className="min-w-0 space-y-1.5">
          <Label htmlFor={`${idPrefix}-spec`}>
            {isVi ? "Cấp 3 · Chuyên ngành cụ thể" : "Level 3 · Specialization"}
          </Label>
          <select
            id={`${idPrefix}-spec`}
            value={specCode ?? ""}
            disabled={!activeSector}
            onChange={(e) =>
              onChange({
                industry_group_code: activeGroup?.code ?? null,
                industry_sector_code: activeSector?.code ?? null,
                specialization_code: e.target.value || null,
              })
            }
            className="flex h-10 w-full min-w-0 max-w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50"
          >
            <option value="">
              {isVi ? "-- Chọn chuyên ngành --" : "-- Select specialization --"}
            </option>
            {(activeSector?.specializations ?? []).map((sp) => (
              <option key={sp.code} value={sp.code}>
                {getTaxonomyLabel(sp, locale)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {breadcrumb ? (
        <div className="flex min-w-0 flex-wrap items-center gap-2 pt-1">
          <Badge
            variant="default"
            className="max-w-full shrink whitespace-normal break-words text-left text-xs leading-snug"
          >
            {breadcrumb}
          </Badge>
        </div>
      ) : null}
    </div>
  );
}
