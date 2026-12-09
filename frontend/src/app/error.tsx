"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <Card className="w-full max-w-md">
        <CardHeader className="flex flex-row items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-error/10 text-error">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <CardTitle className="text-lg">Đã xảy ra lỗi không mong muốn</CardTitle>
            <p className="text-xs text-text-secondary">
              Hệ thống đã ghi nhận sự cố để khắc phục.
            </p>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {error.digest ? (
            <p className="rounded-md bg-surface-muted px-3 py-2 font-mono text-xs text-text-secondary">
              Mã tham chiếu: {error.digest}
            </p>
          ) : null}
          <Button onClick={reset} className="w-full">
            <RefreshCw className="mr-2 h-4 w-4" />
            Thử lại
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
