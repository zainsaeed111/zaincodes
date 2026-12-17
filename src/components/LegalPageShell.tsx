import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  eyebrow: string;
  title: string;
  updatedAt: string;
  children: ReactNode;
};

/** Shared editorial shell for legal & policy pages required for AdSense review. */
export function LegalPageShell({ eyebrow, title, updatedAt, children }: Props) {
  return (
    <main className="section blog-article-page">
      <article className="container blog-article legal-page">
        <nav className="blog-breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <span>{eyebrow}</span>
        </nav>
        <header className="blog-article-head">
          <p className="blog-meta">Policy · Last updated {updatedAt}</p>
          <h1>{title}</h1>
        </header>
        <div className="blog-prose legal-prose">{children}</div>
      </article>
    </main>
  );
}
