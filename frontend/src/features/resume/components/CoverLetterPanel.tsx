"use client";

import { Check, Copy, Download, Loader2, Mail, Sparkles } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { OutputLanguageSelector } from "@/components/shared/OutputLanguageSelector";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  useCoverLettersQuery,
  useGenerateCoverLetterMutation,
} from "@/features/growth/hooks";
import type { CoverLetterTone } from "@/features/growth/schemas";
import { ApiClientError } from "@/lib/api-client";
import { useI18n, type Locale } from "@/lib/i18n";
import type { ResumeListItem } from "../schemas";

interface CoverLetterPanelProps {
  resumes: ResumeListItem[];
  onQuotaExceeded: (reason?: string) => void;
}

export function CoverLetterPanel({ resumes, onQuotaExceeded }: CoverLetterPanelProps) {
  const { locale, isVi } = useI18n();
  const listQuery = useCoverLettersQuery();
  const generateMutation = useGenerateCoverLetterMutation();

  const [companyName, setCompanyName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [resumeId, setResumeId] = useState<string>("");
  const [tone, setTone] = useState<CoverLetterTone>("professional");
  const [outputLanguage, setOutputLanguage] = useState<Locale>(locale);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setOutputLanguage(locale);
  }, [locale]);

  const activeLetter = generateMutation.data ?? listQuery.data?.[0] ?? null;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!companyName.trim() || !jobTitle.trim() || jobDescription.trim().length < 30) return;
    try {
      await generateMutation.mutateAsync({
        company_name: companyName.trim(),
        job_title: jobTitle.trim(),
        job_description: jobDescription.trim(),
        resume_id: resumeId || null,
        tone,
        language: outputLanguage,
      });
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 402) {
        onQuotaExceeded(error.message);
      }
    }
  }

  async function handleCopy() {
    if (!activeLetter) return;
    await navigator.clipboard.writeText(
      `Subject: ${activeLetter.subject_line}\n\n${activeLetter.content_markdown}`,
    );
    setCopied(true);
    toast.success(isVi ? "Đã sao chép Thư ứng tuyển!" : "Cover Letter copied!");
    window.setTimeout(() => setCopied(false), 2000);
  }

  function handleDownloadMd() {
    if (!activeLetter) return;
    const blob = new Blob(
      [`# ${activeLetter.subject_line}\n\n${activeLetter.content_markdown}`],
      { type: "text/markdown;charset=utf-8" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `CoverLetter_${activeLetter.company_name.replace(/\s+/g, "_")}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Mail className="h-4 w-4 text-primary" />
            {isVi
              ? "Tạo Thư ứng tuyển AI (Cover Letter · Zero Hallucination)"
              : "AI Cover Letter Generator (Zero Hallucination)"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="cl-company">{isVi ? "Tên công ty" : "Company Name"}</Label>
                <Input
                  id="cl-company"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="ECCO Vietnam, FPT Software..."
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cl-title">{isVi ? "Vị trí ứng tuyển" : "Target Job Title"}</Label>
                <Input
                  id="cl-title"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="IT Manager, Senior Data Analyst..."
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="cl-cv">{isVi ? "CV tham chiếu (tùy chọn)" : "Reference CV (Optional)"}</Label>
                <select
                  id="cl-cv"
                  value={resumeId}
                  onChange={(e) => setResumeId(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-border bg-surface px-3 text-sm"
                >
                  <option value="">{isVi ? "Chỉ dùng Hồ sơ cá nhân" : "Profile data only"}</option>
                  {resumes.map((r) => (
                    <option key={r.resume_id} value={r.resume_id}>
                      {r.file_name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cl-tone">{isVi ? "Phong cách giọng văn" : "Writing Tone"}</Label>
                <select
                  id="cl-tone"
                  value={tone}
                  onChange={(e) => setTone(e.target.value as CoverLetterTone)}
                  className="flex h-10 w-full rounded-md border border-border bg-surface px-3 text-sm"
                >
                  <option value="professional">{isVi ? "Chuyên nghiệp (Professional)" : "Professional"}</option>
                  <option value="executive">{isVi ? "Lãnh đạo / Quản lý (Executive)" : "Executive"}</option>
                  <option value="concise">{isVi ? "Ngắn gọn súc tích (Concise)" : "Concise"}</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cl-jd">{isVi ? "Mô tả công việc (JD)" : "Job Description (JD)"}</Label>
              <Textarea
                id="cl-jd"
                rows={5}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder={
                  isVi
                    ? "Dán mô tả công việc (tối thiểu 30 ký tự) để AI đối chiếu với kinh nghiệm thật của bạn..."
                    : "Paste the job description (min 30 chars)..."
                }
              />
            </div>

            <div className="flex flex-wrap items-end justify-between gap-4">
              <OutputLanguageSelector
                id="cover-letter-output-lang"
                value={outputLanguage}
                onChange={setOutputLanguage}
                label={isVi ? "Ngôn ngữ Thư ứng tuyển" : "Cover Letter Language"}
                disabled={generateMutation.isPending}
              />
              <Button
                type="submit"
                disabled={
                  generateMutation.isPending ||
                  !companyName.trim() ||
                  !jobTitle.trim() ||
                  jobDescription.trim().length < 30
                }
              >
                {generateMutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="mr-2 h-4 w-4" />
                )}
                {isVi ? "Tạo Thư ứng tuyển AI" : "Generate Cover Letter"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {activeLetter ? (
        <Card className="border-primary/30">
          <CardHeader className="pb-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Badge variant="ai" className="mb-1">
                  {activeLetter.company_name} · {activeLetter.job_title}
                </Badge>
                <CardTitle className="text-base">{activeLetter.subject_line}</CardTitle>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" onClick={() => void handleCopy()}>
                  {copied ? <Check className="mr-1.5 h-4 w-4 text-success" /> : <Copy className="mr-1.5 h-4 w-4" />}
                  {isVi ? "Sao chép" : "Copy"}
                </Button>
                <Button size="sm" variant="outline" onClick={handleDownloadMd}>
                  <Download className="mr-1.5 h-4 w-4" />
                  .md
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {activeLetter.key_highlights.map((h) => (
                <Badge key={h} variant="outline" className="text-xs">
                  ✓ {h}
                </Badge>
              ))}
            </div>
            <div className="whitespace-pre-line rounded-lg border border-border bg-surface-muted/30 p-4 text-sm leading-relaxed text-foreground">
              {activeLetter.content_markdown}
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
