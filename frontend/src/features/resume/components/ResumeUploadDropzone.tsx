"use client";

import { FileUp, Loader2 } from "lucide-react";
import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED_EXTENSIONS = [".pdf", ".docx"];

interface ResumeUploadDropzoneProps {
  isUploading: boolean;
  onFileSelected: (file: File) => void;
}

export function ResumeUploadDropzone({
  isUploading,
  onFileSelected,
}: ResumeUploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  function validateAndEmit(file: File | undefined) {
    setLocalError(null);
    if (!file) return;

    const lower = file.name.toLowerCase();
    if (!ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext))) {
      setLocalError("Chỉ hỗ trợ file CV định dạng .pdf hoặc .docx.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setLocalError("Dung lượng file vượt quá giới hạn tối đa 10 MB.");
      return;
    }
    onFileSelected(file);
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    validateAndEmit(event.target.files?.[0]);
    event.target.value = "";
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    validateAndEmit(event.dataTransfer.files?.[0]);
  }

  return (
    <div className="space-y-3">
      {localError ? <Alert variant="error">{localError}</Alert> : null}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition-colors",
          dragging
            ? "border-primary bg-primary-soft/60"
            : "border-border bg-surface hover:border-primary/50",
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={handleChange}
          className="hidden"
          disabled={isUploading}
        />

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
          {isUploading ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : (
            <FileUp className="h-6 w-6" />
          )}
        </div>

        <h3 className="mt-3 text-base font-semibold text-foreground">
          {isUploading
            ? "Đang tải lên Cloudflare R2 & trích xuất CV..."
            : "Kéo thả file CV vào đây hoặc chọn từ máy"}
        </h3>
        <p className="mt-1 text-xs text-text-secondary">
          Hỗ trợ PDF có text layer &amp; Word (.docx) · Tối đa 10 MB
        </p>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isUploading}
          onClick={() => inputRef.current?.click()}
          className="mt-4"
        >
          Chọn file CV
        </Button>
      </div>
    </div>
  );
}
