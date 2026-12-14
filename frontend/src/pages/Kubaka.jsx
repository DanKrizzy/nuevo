import { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  ExternalLink,
  FileText,
  HelpCircle,
  Landmark,
  Loader2,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import Page from '../components/motion/Page.jsx';
import LiquidReveal from '../components/motion/LiquidReveal.jsx';
import Reveal from '../components/motion/Reveal.jsx';
import SectionHeading from '../components/ui/SectionHeading.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { useToast } from '../context/ToastContext.jsx';
import { kubakaApi } from '../services/index.js';
import { getApiError } from '../services/api.js';
import { cn } from '../lib/utils.js';
import { IMAGES } from '../lib/images.js';

const INITIAL = {
  parcelSizeSqm: '',
  zoneType: 'residential',
  zoneConfirmed: false,
  hasLandTitle: false,
  hasSurveyPlan: false,
  hasApprovedDrawings: false,
  hasUtilities: false,
  siteConditionsReviewed: false,
};

const ZONES = [
  { value: 'residential', label: 'Residential' },
  { value: 'commercial', label: 'Commercial / mixed-use' },
  { value: 'industrial', label: 'Industrial' },
  { value: 'agricultural', label: 'Agricultural' },
  { value: 'unknown', label: 'Not sure' },
];

const CHECKS = [
  { key: 'hasLandTitle', label: 'Land title or ownership proof' },
  { key: 'hasSurveyPlan', label: 'Survey / cadastral plan' },
  { key: 'zoneConfirmed', label: 'Zoning confirmed' },
  { key: 'hasApprovedDrawings', label: 'Drawings by licensed professionals' },
  { key: 'hasUtilities', label: 'Road, water, electricity access' },
  { key: 'siteConditionsReviewed', label: 'Slope, drainage and site conditions reviewed' },
];

const STATUS_META = {
  complete: { icon: CheckCircle2, label: 'Ready', tone: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200' },
  review: { icon: HelpCircle, label: 'Verify', tone: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' },
  missing: { icon: AlertTriangle, label: 'Missing', tone: 'text-red-700', bg: 'bg-red-50 border-red-200' },
};

export default function Kubaka() {
  usePageTitle('KUBAKA guidance');
  const { toast } = useToast();
  const [form, setForm] = useState(INITIAL);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (key) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [key]: value }));
  };

  const runAssessment = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await kubakaApi.assess({
        ...form,
        parcelSizeSqm: Number(form.parcelSizeSqm) || 0,
      });
      setResult(data);
      toast('Preliminary assessment ready. This is not a permit decision.', 'info');
      requestAnimationFrame(() => {
        document.getElementById('assessment-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } catch (err) {
      const parsed = getApiError(err, 'The assessment service is not available right now.');
      setError(parsed.message);
      toast(parsed.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setForm(INITIAL);
    setResult(null);
    setError('');
  };

  return (
    <Page>
      <section className="relative overflow-hidden bg-forest-950 pb-20 pt-36 text-cream sm:pt-40">
        <div className="absolute inset-0">
          <img src={IMAGES.kubaka} alt="" className="h-full w-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-950 via-forest-950/90 to-forest-950/45" />
        </div>
        <div className="container-page relative">
          <Reveal className="max-w-3xl">
            <span className="eyebrow eyebrow-light">KUBAKA · building permits</span>
            <h1 className="mt-5 text-4xl leading-[1.04] text-cream sm:text-5xl lg:text-6xl">
              Plan the build before the spend.
            </h1>
            <p className="mt-6 max-w-2xl text-sm leading-8 text-cream/65 sm:text-base">
              A preliminary readiness check for land and construction in Rwanda. It helps you see
              what is in place, what needs verifying, and which official steps come next.
            </p>
            <div className="mt-7 inline-flex flex-wrap items-center gap-2 rounded-2xl border border-amber-300/25 bg-amber-300/10 px-4 py-3 text-[0.68rem] leading-5 text-amber-100">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              Urugo does not issue permits or certify zoning. This tool is educational only.
            </div>
          </Reveal>
        </div>
      </section>

      <LiquidReveal as="section" className="section bg-cream">
        <div className="container-page">
          <SectionHeading
            eyebrow="Preliminary self-check"
            title="Where does your project stand?"
            description="Answer six practical questions. The result is a readiness snapshot, not an official assessment."
          />

          <div className="mt-10 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
            <Reveal>
              <form onSubmit={runAssessment} className="rounded-3xl border border-forest-900/10 bg-white/70 p-6 shadow-soft sm:p-8">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label" htmlFor="parcel-size">
                      Approximate parcel size (m²)
                    </label>
                    <input
                      id="parcel-size"
                      type="number"
                      min="0"
                      value={form.parcelSizeSqm}
                      onChange={set('parcelSizeSqm')}
                      className="field"
                      placeholder="e.g. 600"
                    />
                  </div>
                  <div>
                    <label className="label" htmlFor="zone-type">
                      Proposed use / zone
                    </label>
                    <select id="zone-type" value={form.zoneType} onChange={set('zoneType')} className="field">
                      {ZONES.map((zone) => (
                        <option key={zone.value} value={zone.value}>
                          {zone.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-6">
                  <p className="label">What is already in place?</p>
                  <div className="space-y-2">
                    {CHECKS.map((check) => (
                      <label
                        key={check.key}
                        className={cn(
                          'flex cursor-pointer items-center justify-between gap-4 rounded-xl border px-4 py-3 text-sm transition',
                          form[check.key]
                            ? 'border-forest-700/30 bg-forest-50 text-forest-950'
                            : 'border-forest-900/10 bg-white text-charcoal/65 hover:border-forest-900/25'
                        )}
                      >
                        <span>{check.label}</span>
                        <input
                          type="checkbox"
                          className="checkbox"
                          checked={Boolean(form[check.key])}
                          onChange={set(check.key)}
                        />
                      </label>
                    ))}
                  </div>
                </div>

                {error && (
                  <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-xs text-red-700">{error}</p>
                )}

                <div className="mt-6 flex flex-wrap gap-2">
                  <button type="submit" disabled={loading} className="btn-primary flex-1">
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Reviewing…
                      </>
                    ) : (
                      <>
                        <ClipboardCheck className="h-4 w-4" /> Run preliminary check
                      </>
                    )}
                  </button>
                  <button type="button" onClick={reset} className="btn-outline">
                    <RotateCcw className="h-4 w-4" /> Reset
                  </button>
                </div>
              </form>
            </Reveal>

            <Reveal delay={0.08}>
              <div id="assessment-result" className="scroll-mt-28">
                {result ? (
                  <AssessmentResult result={result} />
                ) : (
                  <div className="rounded-3xl border border-dashed border-forest-900/15 bg-white/40 p-8">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-900/5 text-forest-800">
                      <Landmark className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 font-display text-2xl text-forest-950">Your result will appear here</h3>
                    <p className="mt-2 text-sm leading-7 text-charcoal/55">
                      Complete the checklist to see a readiness level, the items that still need
                      verification, and the official channels to use.
                    </p>
                    <ul className="mt-5 space-y-2 text-xs text-charcoal/50">
                      {[
                        'No permit approval or zoning certification',
                        'No collection of identity documents',
                        'Clear links to KUBAKA and RHA',
                      ].map((item) => (
                        <li key={item} className="flex items-center gap-2">
                          <Circle className="h-2 w-2 fill-gold text-gold" /> {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </LiquidReveal>

      <LiquidReveal as="section" className="section bg-sand/40">
        <div className="container-page grid gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <span className="eyebrow">Before you apply</span>
            <h2 className="mt-4 text-3xl leading-[1.08] text-forest-950">
              The documents that matter.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-7 text-charcoal/60">
              Requirements vary by project and district. This is a practical starting list to discuss
              with your architect, engineer and the local One Stop Centre.
            </p>
            <ul className="mt-6 space-y-2.5">
              {[
                'National ID or passport of the owner',
                'Land title or ownership documentation',
                'Survey / cadastral plan with parcel identifier',
                'Architectural drawings signed by a licensed architect',
                'Structural drawings signed by a licensed engineer',
                'Site plan showing access, setbacks and parking',
                'Proof of payment of applicable fees',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-charcoal/65">
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" /> {item}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="rounded-3xl bg-forest-950 p-7 text-cream sm:p-8">
              <ShieldCheck className="h-6 w-6 text-gold-light" />
              <h2 className="mt-4 font-display text-2xl">Use the official channels.</h2>
              <p className="mt-3 text-sm leading-7 text-cream/60">
                Applications and permit decisions belong to the authorities. Use these official
                resources to confirm requirements and track your application.
              </p>
              <div className="mt-6 space-y-3">
                <a
                  href="https://kubaka.gov.rw/"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-2xl border border-cream/15 bg-cream/5 px-4 py-3 transition hover:bg-cream/10"
                >
                  <span>
                    <span className="block text-sm font-semibold text-cream">KUBAKA platform</span>
                    <span className="text-[0.65rem] text-cream/40">kubaka.gov.rw</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-gold-light" />
                </a>
                <a
                  href="https://www.rha.gov.rw/"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-2xl border border-cream/15 bg-cream/5 px-4 py-3 transition hover:bg-cream/10"
                >
                  <span>
                    <span className="block text-sm font-semibold text-cream">Rwanda Housing Authority</span>
                    <span className="text-[0.65rem] text-cream/40">rha.gov.rw</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-gold-light" />
                </a>
              </div>
              <p className="mt-5 text-[0.68rem] leading-5 text-cream/35">
                Urugo is not affiliated with these agencies and cannot influence permit outcomes.
              </p>
            </div>
          </Reveal>
        </div>
      </LiquidReveal>
    </Page>
  );
}

function AssessmentResult({ result }) {
  const statuses = result.checks || [];
  return (
    <div className="overflow-hidden rounded-3xl border border-forest-900/10 bg-white shadow-soft">
      <div className="bg-forest-950 p-6 text-cream">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[0.6rem] font-bold uppercase tracking-[0.18em] text-gold-light">
              Preliminary result
            </p>
            <p className="mt-2 font-display text-3xl">{result.readiness}</p>
            <p className="mt-1 text-xs text-cream/50">{result.zone}</p>
          </div>
          <div className="relative flex h-20 w-20 items-center justify-center rounded-full border-4 border-cream/15">
            <span className="font-display text-2xl text-cream">{result.score}%</span>
          </div>
        </div>
        <p className="mt-4 text-xs leading-6 text-cream/60">{result.summary}</p>
      </div>

      <div className="p-6">
        <div className="space-y-2">
          {statuses.map((check) => {
            const meta = STATUS_META[check.status] || STATUS_META.review;
            const Icon = meta.icon;
            return (
              <div key={check.key} className={cn('flex items-start gap-3 rounded-xl border px-4 py-3', meta.bg)}>
                <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', meta.tone)} />
                <div>
                  <p className="text-xs font-semibold text-charcoal/80">{check.label}</p>
                  <p className="mt-0.5 text-[0.68rem] leading-5 text-charcoal/50">{check.guidance}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6">
          <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-charcoal/45">
            Next steps
          </p>
          <ol className="mt-2 space-y-2">
            {result.nextSteps.map((step, index) => (
              <li key={step} className="flex gap-2.5 text-xs leading-5 text-charcoal/60">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest-900/5 text-[0.6rem] font-bold text-forest-800">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {(result.resources || []).map((resource) => (
            <a
              key={resource.url}
              href={resource.url}
              target="_blank"
              rel="noreferrer"
              className="btn-outline btn-sm"
            >
              {resource.label} <ExternalLink className="h-3 w-3" />
            </a>
          ))}
        </div>

        <p className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-[0.65rem] leading-5 text-amber-900">
          {result.disclaimer}
        </p>
      </div>
    </div>
  );
}
