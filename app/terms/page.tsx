import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalPage } from '@/components/legal/legal-page'
import { CONTACT_EMAIL, MINIMUM_AGE, OWNER_NAME, SITE_NAME } from '@/lib/legal'

export const metadata: Metadata = {
  title: `Terms of Service | ${SITE_NAME}`,
  description: `The terms that apply when you use ${SITE_NAME} and create a fan account.`,
}

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" current="/terms">
      <section>
        <h2>1. Agreement</h2>
        <p>
          These Terms of Service (&quot;Terms&quot;) govern your use of {SITE_NAME} (the &quot;Site&quot;), operated by{' '}
          {OWNER_NAME} (&quot;we&quot;, &quot;us&quot;). By creating an account or using the Site, you agree to these
          Terms and to our <Link href="/privacy" className="text-sixteen underline">Privacy Policy</Link>. If you do not
          agree, do not use the Site.
        </p>
      </section>

      <section>
        <h2>2. Eligibility</h2>
        <p>
          You must be at least {MINIMUM_AGE} years old to create an account. If you are under the age of majority where
          you live, you confirm a parent or legal guardian has reviewed and agreed to these Terms on your behalf. We do
          not knowingly collect personal information from children under {MINIMUM_AGE}; if we learn we have, we will
          delete it.
        </p>
      </section>

      <section>
        <h2>3. Your account</h2>
        <ul>
          <li>Provide accurate information and keep your password confidential.</li>
          <li>You are responsible for activity under your account.</li>
          <li>Tell us promptly at {CONTACT_EMAIL} if you suspect unauthorized access.</li>
          <li>You may delete your account at any time from your account page.</li>
        </ul>
      </section>

      <section>
        <h2>4. Intellectual property</h2>
        <p>
          All music, artwork, 3D worlds, characters, names, logos, and other content on the Site are owned by or
          licensed to {OWNER_NAME} and are protected by copyright, trademark, and other laws. We grant you a limited,
          personal, non-commercial, revocable license to view and interact with the Site. You may not copy, download,
          rip, record, redistribute, resell, or create derivative works from any content without written permission.
        </p>
      </section>

      <section>
        <h2>5. Acceptable use</h2>
        <p>You agree not to:</p>
        <ul>
          <li>Harass, threaten, impersonate, or harm others, including the artist.</li>
          <li>Attempt to access other accounts, our systems, or data you are not authorized to access.</li>
          <li>Scrape, reverse engineer, or overload the Site, or use bots or automated tools.</li>
          <li>Upload or transmit malware, spam, or unlawful content.</li>
          <li>Use the Site for any illegal purpose.</li>
        </ul>
      </section>

      <section>
        <h2>6. Suspension and termination</h2>
        <p>
          We may suspend or terminate your account at any time, with or without notice, if we believe you have violated
          these Terms or to protect the Site, the artist, or other fans.
        </p>
      </section>

      <section>
        <h2>7. Disclaimers</h2>
        <p>
          The Site is provided &quot;as is&quot; and &quot;as available&quot; without warranties of any kind, express or
          implied, including merchantability, fitness for a particular purpose, and non-infringement. We do not
          guarantee the Site will be uninterrupted, error-free, or secure.
        </p>
      </section>

      <section>
        <h2>8. Limitation of liability</h2>
        <p>
          To the fullest extent permitted by law, {OWNER_NAME} will not be liable for any indirect, incidental, special,
          consequential, or punitive damages, or any loss of data, profits, or goodwill, arising from your use of the
          Site. Our total liability for any claim will not exceed US$50. Some jurisdictions do not allow these
          limitations, so they may not apply to you.
        </p>
      </section>

      <section>
        <h2>9. Indemnity</h2>
        <p>
          You agree to indemnify and hold harmless {OWNER_NAME} from claims, damages, and expenses (including reasonable
          legal fees) arising from your misuse of the Site or violation of these Terms.
        </p>
      </section>

      <section>
        <h2>10. Changes</h2>
        <p>
          We may update these Terms. If changes are material, we will ask you to accept the new version the next time
          you sign in. Continued use after changes means you accept them.
        </p>
      </section>

      <section>
        <h2>11. Governing law</h2>
        <p>
          These Terms are governed by the laws of the State of California, USA, without regard to conflict-of-law rules,
          except where local consumer law gives you additional rights.
        </p>
      </section>

      <section>
        <h2>12. Contact</h2>
        <p>Questions about these Terms: {CONTACT_EMAIL}</p>
      </section>
    </LegalPage>
  )
}
