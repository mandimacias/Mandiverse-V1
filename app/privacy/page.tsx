import type { Metadata } from 'next'
import { LegalPage } from '@/components/legal/legal-page'
import { CONTACT_EMAIL, MINIMUM_AGE, OWNER_NAME, SITE_NAME } from '@/lib/legal'

export const metadata: Metadata = {
  title: `Privacy Policy | ${SITE_NAME}`,
  description: `How ${SITE_NAME} collects, uses, and protects fan information.`,
}

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" current="/privacy">
      <section>
        <h2>Who we are</h2>
        <p>
          {SITE_NAME} is operated by {OWNER_NAME}. This policy explains what personal information we collect, why, and
          the choices you have. Contact us at {CONTACT_EMAIL}.
        </p>
      </section>

      <section>
        <h2>Information we collect</h2>
        <ul>
          <li>
            <strong>Account details</strong> you give us: name, email address, and password (stored only as a secure
            one-way hash — we never see your actual password).
          </li>
          <li>
            <strong>Fan profile</strong> details you choose to add: display name, city, and favorite world.
          </li>
          <li>
            <strong>Consent records</strong>: the date you accepted our Terms, the version accepted, and your marketing
            preference.
          </li>
          <li>
            <strong>Security data</strong>: IP address and browser type tied to your login session, used to keep your
            account secure.
          </li>
          <li>
            <strong>Usage data</strong>: anonymous page-view analytics, only if you accept analytics cookies.
          </li>
        </ul>
      </section>

      <section>
        <h2>How we use it</h2>
        <ul>
          <li>To create and secure your account and keep you signed in.</li>
          <li>To personalize your experience in the Mandiverse.</li>
          <li>To send news and releases, only if you opted in. You can opt out at any time.</li>
          <li>To prevent fraud and abuse, and to comply with legal obligations.</li>
        </ul>
        <p>
          Legal bases (for visitors in the EU/UK): performance of our contract with you, your consent (marketing and
          analytics), and our legitimate interest in keeping the Site secure.
        </p>
      </section>

      <section>
        <h2>We do not sell your data</h2>
        <p>
          We do not sell or rent your personal information, and we do not share it for cross-context behavioral
          advertising. We share data only with service providers that help us run the Site (hosting, database, and
          analytics), who are contractually required to protect it, or when required by law.
        </p>
      </section>

      <section>
        <h2>How we protect it</h2>
        <p>
          Data is encrypted in transit (HTTPS) and stored in a managed database with restricted access. Passwords are
          hashed, sessions use secure HTTP-only cookies, and every account request is checked on our servers so fans can
          only ever access their own information. No system is perfectly secure, but we work to protect your data.
        </p>
      </section>

      <section>
        <h2>How long we keep it</h2>
        <p>
          We keep your account data while your account is active. When you delete your account, your profile and login
          data are permanently removed from our database. Backups may retain data for a short period before being
          overwritten.
        </p>
      </section>

      <section>
        <h2>Your rights</h2>
        <p>Depending on where you live (including under GDPR and the CCPA/CPRA), you may have the right to:</p>
        <ul>
          <li>Access and download the personal information we hold about you.</li>
          <li>Correct inaccurate information (editable from your account page).</li>
          <li>Delete your account and data (available from your account page).</li>
          <li>Withdraw consent for marketing or analytics at any time.</li>
          <li>Object to or restrict certain processing, and lodge a complaint with a data protection authority.</li>
        </ul>
        <p>
          To exercise any right, use your account page or email {CONTACT_EMAIL}. We will not discriminate against you
          for exercising your rights.
        </p>
      </section>

      <section>
        <h2>Children</h2>
        <p>
          The Site is not directed to children under {MINIMUM_AGE}, and we do not knowingly collect their information.
          If you believe a child has given us information, contact us and we will delete it.
        </p>
      </section>

      <section>
        <h2>International transfers</h2>
        <p>
          Our service providers may process data in the United States and other countries. Where required, we rely on
          appropriate safeguards for these transfers.
        </p>
      </section>

      <section>
        <h2>Changes</h2>
        <p>We will post updates here and, for material changes, notify you when you next sign in.</p>
      </section>
    </LegalPage>
  )
}
