"use client";

import { Award, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getProfileDict, useI18n } from "@/lib/i18n";
import type { CertificationItem } from "../schemas";

interface CertificationsTabProps {
  items: CertificationItem[];
  onChange: (items: CertificationItem[]) => void;
}

export function CertificationsTab({ items, onChange }: CertificationsTabProps) {
  const { locale, isVi } = useI18n();
  const t = getProfileDict(locale).certifications;

  function handleAdd() {
    onChange([
      ...items,
      {
        name: "",
        issuer: "",
        issue_date: null,
        expiry_date: null,
        credential_url: null,
      },
    ]);
  }

  function handleUpdate(index: number, patch: Partial<CertificationItem>) {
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
            ? "Liệt kê chứng chỉ nghề nghiệp (AWS, CompTIA, Cisco, Microsoft, PMP, IEC 62443...)."
            : "List your professional certifications (AWS, CompTIA, Cisco, Microsoft, PMP, IEC 62443...)."}
        </p>
        <Button type="button" size="sm" onClick={handleAdd}>
          <Plus className="mr-1.5 h-4 w-4" />
          {t.addBtn}
        </Button>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border p-10 text-center">
          <Award className="h-10 w-10 text-text-muted" />
          <h3 className="mt-3 text-base font-semibold">{t.title}</h3>
          <p className="mt-1 text-sm text-text-secondary">{t.empty}</p>
          <Button type="button" className="mt-4" onClick={handleAdd}>
            <Plus className="mr-1.5 h-4 w-4" />
            {t.addBtn}
          </Button>
        </div>
      ) : (
        items.map((cert, index) => (
          <Card key={cert.id ?? `cert-${index}`}>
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
                <div className="space-y-1.5">
                  <Label htmlFor={`cert-name-${index}`}>{t.name} *</Label>
                  <Input
                    id={`cert-name-${index}`}
                    name={`cert_name_${index}`}
                    value={cert.name}
                    onChange={(e) => handleUpdate(index, { name: e.target.value })}
                    placeholder={
                      isVi
                        ? "VD: AWS Solutions Architect Associate"
                        : "e.g. AWS Solutions Architect Associate"
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`cert-issuer-${index}`}>{t.issuer} *</Label>
                  <Input
                    id={`cert-issuer-${index}`}
                    name={`cert_issuer_${index}`}
                    value={cert.issuer}
                    onChange={(e) => handleUpdate(index, { issuer: e.target.value })}
                    placeholder={isVi ? "VD: Amazon Web Services" : "e.g. Amazon Web Services"}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`cert-issue-${index}`}>{t.issueDate}</Label>
                  <Input
                    id={`cert-issue-${index}`}
                    name={`cert_issue_${index}`}
                    type="date"
                    value={cert.issue_date ?? ""}
                    onChange={(e) => handleUpdate(index, { issue_date: e.target.value || null })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`cert-expiry-${index}`}>{t.expiryDate}</Label>
                  <Input
                    id={`cert-expiry-${index}`}
                    name={`cert_expiry_${index}`}
                    type="date"
                    value={cert.expiry_date ?? ""}
                    onChange={(e) => handleUpdate(index, { expiry_date: e.target.value || null })}
                  />
                </div>
                <div className="space-y-1.5 md:col-span-2">
                  <Label htmlFor={`cert-url-${index}`}>{t.credentialUrl}</Label>
                  <Input
                    id={`cert-url-${index}`}
                    name={`cert_url_${index}`}
                    value={cert.credential_url ?? ""}
                    onChange={(e) =>
                      handleUpdate(index, { credential_url: e.target.value || null })
                    }
                    placeholder="https://www.credly.com/badges/..."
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
