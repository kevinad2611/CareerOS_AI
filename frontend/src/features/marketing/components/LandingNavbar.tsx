import { Sparkles } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function LandingNavbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="inline-flex items-center gap-2 text-base font-bold text-foreground">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
            <Sparkles className="h-4 w-4" />
          </span>
          CareerOS AI
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-text-secondary md:flex">
          <a href="#features" className="hover:text-foreground">
            Tính năng
          </a>
          <a href="#roles" className="hover:text-foreground">
            Đối tượng
          </a>
          <a href="#pricing" className="hover:text-foreground">
            Bảng giá
          </a>
        </nav>

        <div className="flex items-center gap-2.5">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/login">Đăng nhập</Link>
          </Button>
          <Button size="sm" asChild>
            <Link href="/register">Dùng thử miễn phí</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
