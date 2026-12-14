import Page from '../components/motion/Page.jsx';
import { useSeo } from '../hooks/useSeo.js';
import { siteUrl } from '../lib/utils.js';

export default function Privacy() {
  useSeo({
    title: 'Privacy and data choices | Urugo',
    description: 'How Urugo handles account details, enquiries, saved searches, cookies and account deletion.',
    canonical: `${siteUrl()}/privacy`,
  });

  return (
    <Page className="page-shell">
      <article className="container-page max-w-3xl">
        <span className="eyebrow">Privacy</span>
        <h1 className="mt-3 text-3xl text-forest-950 sm:text-4xl">Your data and your choices.</h1>
        <p className="mt-4 text-sm leading-7 text-charcoal/60">
          This page explains, in plain language, what Urugo stores when you use the marketplace. It is a
          product notice, not a substitute for legal advice. Verify it with a qualified Rwandan adviser before
          launch.
        </p>

        <div className="prose-urugo mt-8 space-y-7 text-sm leading-7 text-charcoal/65">
          <section>
            <h2 className="font-display text-xl text-forest-950">What we collect</h2>
            <p>
              Account details you provide (name, email, phone, company and licence details for agents), saved
              homes, saved searches, enquiries, viewing requests, reviews, reports and notification choices.
              We also record which listings you view so the “recently viewed” feature works.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl text-forest-950">Why we use it</h2>
            <p>
              To operate your account, deliver enquiries to the relevant lister, show saved or recommended
              listings, moderate reviews and reports, prevent abuse, and improve the catalogue. We do not sell
              personal data.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl text-forest-950">Cookies and local storage</h2>
            <p>
              Urugo stores a sign-in token, language choice, comparison list and a guest session identifier in
              your browser. These keep the service working between visits. You can clear them through your
              browser settings; clearing the sign-in token signs you out.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl text-forest-950">Maps and neighbourhood data</h2>
            <p>
              Nearby-place information uses OpenStreetMap data via the Overpass API and is attributed to
              OpenStreetMap contributors under the ODbL licence. Map tiles are provided by the configured tile
              provider. Those services may receive your IP address when content loads.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl text-forest-950">Retention and deletion</h2>
            <p>
              You can deactivate and anonymise your profile from Account settings. Some records may be retained
              in a minimised form where needed for legal, fraud-prevention, dispute or transaction-integrity
              reasons. Listing and enquiry records may also remain linked to the other party’s history.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl text-forest-950">Your choices</h2>
            <p>
              You can update profile details, choose English, Kinyarwanda, French or Swahili, control in-app,
              email, WhatsApp and matching notifications, clear smart-search history, and delete your account.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl text-forest-950">Contact</h2>
            <p>
              For a correction, access request or privacy concern, use the contact form or the contact email
              published in the site footer. We will route the request to the operator responsible for the
              deployment.
            </p>
          </section>
        </div>
      </article>
    </Page>
  );
}
