import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { LAST_UPDATED } from '@/lib/legal'

const LINKS = [
  { href: '/terms', label: 'Terms of Service' },
  { href: '/privacy', label: 'Privacy Policy' },
  { href: '/cookies', label: 'Cookie Policy' },
]

export function LegalPage({
  title,
  current,
  children,
}: {
  title: string
  current: string
  children: React.ReactNode
}) {
  return (
    <div className="h-dvh overflow-y-auto">
      <main className="mx-auto flex max-w-2xl flex-col gap-10 px-6 py-12">
        <header className="flex flex-col gap-6">
          <Link
            href="/"
            className="flex w-fit items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to the Mandiverse
          </Link>
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-3xl font-semibold text-balance md:text-4xl">{title}</h1>
            <p className="text-sm text-muted-foreground">Last updated {LAST_UPDATED}</p>
          </div>
          <nav aria-label="Legal documents" className="flex flex-wrap gap-2">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={l.href === current ? 'page' : undefined}
                className="rounded-full border px-4 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:border-sixteen aria-[current=page]:text-sixteen"
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </header>
        <article className="flex flex-col gap-8 leading-relaxed text-foreground/90 [&_h2]:mb-3 [&_h2]:font-display [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-foreground [&_li]:ml-5 [&_li]:list-disc [&_p+p]:mt-3 [&_ul]:mt-3 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1.5">
          {children}
        </article>
      </main>
    </div>
  )
}
