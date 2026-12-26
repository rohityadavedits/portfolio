import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

export function AdminPanel({ title, description, children }: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="admin-shell">
      <div className="admin-wrap">
        <Link href="/" className="brand mb-8 w-fit">
          <span className="brand-mark" aria-hidden="true">RY</span>
          <span>Rohit Yadav</span>
        </Link>
        <section aria-labelledby="admin-title" className="admin-panel">
          <p className="eyebrow mb-3">Portfolio admin</p>
          <h1 id="admin-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
          <div className="mt-6">{children}</div>
        </section>
        <Link href="/" className="mt-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft size={15} aria-hidden="true" /> Back to portfolio
        </Link>
      </div>
    </main>
  );
}
