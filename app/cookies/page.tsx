import type { Metadata } from 'next'
import { LegalPage } from '@/components/legal/legal-page'
import { CookieSettingsButton } from '@/components/legal/cookie-settings-button'
import { SITE_NAME } from '@/lib/legal'

export const metadata: Metadata = {
  title: `Cookie Policy | ${SITE_NAME}`,
  description: `The cookies ${SITE_NAME} uses and how to manage them.`,
}

const COOKIES = [
  {
    name: 'better-auth.session_token',
    type: 'Essential',
    purpose: 'Keeps you securely signed in to your fan account.',
    duration: '7 days',
  },
  {
    name: 'mv_cookie_consent',
    type: 'Essential',
    purpose: 'Remembers your cookie choice so we don’t ask every visit.',
    duration: '12 months',
  },
  {
    name: 'Vercel Analytics',
    type: 'Analytics (optional)',
    purpose: 'Anonymous page-view counts to help us improve the Site. Only loaded if you accept.',
    duration: 'Session',
  },
]

export default function CookiesPage() {
  return (
    <LegalPage title="Cookie Policy" current="/cookies">
      <section>
        <h2>What cookies are</h2>
        <p>
          Cookies are small files stored by your browser. We use essential cookies to make the Site work and, with your
          permission, optional analytics to understand how fans use it. We do not use advertising or tracking cookies.
        </p>
      </section>

      <section>
        <h2>Cookies we use</h2>
        <div className="mt-3 overflow-x-auto rounded-lg border">
          <table className="w-full text-left text-sm">
            <thead className="bg-card text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Name</th>
                <th scope="col" className="px-4 py-3 font-medium">Type</th>
                <th scope="col" className="px-4 py-3 font-medium">Purpose</th>
                <th scope="col" className="px-4 py-3 font-medium">Duration</th>
              </tr>
            </thead>
            <tbody>
              {COOKIES.map((c) => (
                <tr key={c.name} className="border-t align-top">
                  <td className="px-4 py-3 font-mono text-xs">{c.name}</td>
                  <td className="px-4 py-3">{c.type}</td>
                  <td className="px-4 py-3">{c.purpose}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{c.duration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2>Managing your choice</h2>
        <p>
          Essential cookies can&apos;t be switched off because the Site won&apos;t work without them. You can change your
          analytics choice any time:
        </p>
        <div className="mt-4">
          <CookieSettingsButton />
        </div>
        <p>You can also block or delete cookies in your browser settings, though signing in may stop working.</p>
      </section>
    </LegalPage>
  )
}
