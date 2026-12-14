import Page from '../components/motion/Page.jsx';
import { useSeo } from '../hooks/useSeo.js';
import { siteUrl } from '../lib/utils.js';

export default function Terms() {
  useSeo({
    title: 'Terms of use | Urugo',
    description: 'The ground rules for using the Urugo real estate marketplace.',
    canonical: `${siteUrl()}/terms`,
  });

  return (
    <Page className="page-shell">
      <article className="container-page max-w-3xl">
        <span className="eyebrow">Terms</span>
        <h1 className="mt-3 text-3xl text-forest-950 sm:text-4xl">Using Urugo responsibly.</h1>
        <p className="mt-4 text-sm leading-7 text-charcoal/60">
          These terms are a practical starting point for a demonstration marketplace. Have them reviewed by a
          qualified Rwandan lawyer before a commercial launch.
        </p>

        <div className="prose-urugo mt-8 space-y-7 text-sm leading-7 text-charcoal/65">
          <section>
            <h2 className="font-display text-xl text-forest-950">Listings are advertiser-supplied</h2>
            <p>
              Listers are responsible for the accuracy of prices, availability, documents and property details.
              A verification badge reflects an internal document-review workflow only. It is not a government
              title search, a valuation or a guarantee.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl text-forest-950">Do your own checks</h2>
            <p>
              Visit the property, confirm ownership and boundaries, check licences and approvals with the
              relevant authorities, and obtain independent legal and financial advice before paying money.
              KUBAKA output on Urugo is preliminary guidance and does not replace official processes.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl text-forest-950">Acceptable use</h2>
            <p>
              Do not post false, discriminatory, unlawful or misleading content, impersonate another person,
              scrape private data, attempt to bypass access controls, or use reports and reviews to harass
              others. We may remove content or suspend accounts.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl text-forest-950">Reviews and reports</h2>
            <p>
              Reviews are moderated before publication and should describe a genuine experience. “Contacted via
              Urugo” means a platform enquiry or viewing record exists; it is not a guarantee of identity,
              quality or completion.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl text-forest-950">Estimates and availability</h2>
            <p>
              Investment calculations, area statistics and smart-search rankings are informational estimates.
              They may be incomplete or out of date and are not financial advice. Listings may change or be
              withdrawn without notice.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl text-forest-950">Contact</h2>
            <p>Questions about these terms can be sent through the contact page or the footer contact email.</p>
          </section>
        </div>
      </article>
    </Page>
  );
}
