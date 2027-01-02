import Link from "next/link";
import { Suspense } from "react";
import { site } from "@/config/site";
import { Compte } from "@/components/Compte";

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="text-xl font-extrabold tracking-tight text-brand">{site.shortName}</span>
          <span className="text-sm font-semibold text-muted">Home Service</span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium md:flex" aria-label="Navigation principale">
          {site.nav.map((item) => (
            <Link key={item.href} href={item.href} className="text-ink hover:text-brand">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
        <Suspense fallback={null}><Compte /></Suspense>
        {/* Menu mobile sans JavaScript */}
        <details className="relative md:hidden">
          <summary className="cursor-pointer list-none rounded-md border border-line px-3 py-2 text-sm font-semibold">
            Menu
          </summary>
          <div className="absolute right-0 mt-2 w-56 rounded-lg border border-line bg-white p-2 shadow-lg">
            {site.nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block rounded-md px-3 py-2 text-sm font-medium hover:bg-brand-soft"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </details>
        </div>
      </div>
    </header>
  );
}
